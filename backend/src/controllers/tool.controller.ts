import {
  imageSchema,
  ToolDto,
  toolSchema,
  ToolUpdateDto,
} from "../schemas/Tool";
import { ERRORS, handleServerError } from "../helpers/errors.helper";
import { prisma, utils } from "../utils";
import { FastifyReply, FastifyRequest } from "fastify";
import { MultipartFile } from "@fastify/multipart";
import { defaultImagePath } from "../utils";
import { v4 as uuidv4 } from "uuid";

import fs from "fs";
import path from "path";
import {
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
} from "@prisma/client/runtime/library";

export const getTools = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const tools = await prisma.tool.findMany();
    reply.status(200).send({ data: tools });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const addTool = async (
  request: FastifyRequest<{
    Body: ToolDto;
  }>,
  reply: FastifyReply,
) => {
  const fields: Record<string, string> = {};
  let uploadedFile: MultipartFile | undefined;
  let filePath: string | undefined;
  try {
    const parts = request.parts();

    for await (const part of parts) {
      if (part.type === "file") {
        imageSchema.validate(part);

        uploadedFile = part;

        const file = uploadedFile.file;
        const fileName = uuidv4();
        const extension = path.extname(uploadedFile.filename);

        const uploadFolder = path.join(__dirname, "../../uploads/tools");
        if (!fs.existsSync(uploadFolder)) {
          fs.mkdirSync(uploadFolder, { recursive: true });
        }

        filePath = path.join(uploadFolder, `${fileName}${extension}`);
        const writeStream = fs.createWriteStream(filePath);
        file.pipe(writeStream);

        await new Promise<void>((resolve, reject) => {
          writeStream.on("finish", () => resolve());
          writeStream.on("error", (err) => reject(err));
        });

        fields["imagePath"] = path.join(
          "uploads/tools",
          `${fileName}${extension}`,
        );
        console.log(`File uploaded to ${filePath}`);
      } else {
        fields[part.fieldname] = await part.value.toString();
      }
    }

    const {
      name,
      specialToolId,
      commonTool,
      countTowardsAllowedQuantity,
      description,
      quantity,
      imagePath,
    } = fields;
    toolSchema.validate({
      name,
      specialToolId,
      commonTool,
      description,
      quantity,
    });

    const tool = await prisma.tool.create({
      data: {
        name: name,
        specialToolId:
          specialToolId === "" ? null : parseInt(specialToolId, 10),
        commonTool: commonTool === "true",
        countTowardsAllowedQuantity: countTowardsAllowedQuantity === "true",
        description: description || "",
        quantity: parseInt(quantity, 10),
        imagePath: uploadedFile ? `${imagePath}` : defaultImagePath,
      },
    });

    console.log(`Added ${fields.name} to the database :`, tool);

    reply.status(200).send({
      data: tool,
    });
  } catch (e) {
    console.log(e);

    if (filePath && fs.existsSync(filePath) && filePath !== defaultImagePath) {
      fs.unlinkSync(filePath);
      console.log(
        `Deleted uploaded image due to error in creation. Filepath: ${filePath}`,
      );
    }

    if (e instanceof PrismaClientKnownRequestError) {
      if (
        e.code === "P2002" &&
        Array.isArray(e.meta?.target) &&
        e.meta.target.includes("name")
      ) {
        handleServerError(reply, ERRORS.toolExists);
        return;
      }
    }

    handleServerError(reply, e);
  }
};

export const addSeveralTools = async (
  request: FastifyRequest<{
    Body: { csvFile: File };
  }>,
  reply: FastifyReply,
) => {
  let tempFilePath: string | undefined;
  try {
    const { newItems, tempFilePath: temporaryFilePath } =
      await utils.parseCSVFile(request);
    tempFilePath = temporaryFilePath;

    await prisma.$transaction(async (prisma) => {
      const specialTools = await prisma.specialTool.findMany({
        select: {
          id: true,
          name: true,
        },
      });

      const specialToolHash = specialTools.reduce((acc, specialTool) => {
        acc[specialTool.name] = specialTool.id;
        return acc;
      }, {});

      const addedTools = await prisma.tool.createMany({
        data: newItems.map((row) => ({
          name: row.name.trim(),
          description: row.description.trim(),
          quantity: utils.checkNumeric(row.quantity, -1, "quantity"),
          imagePath: "",
          countTowardsAllowedQuantity: utils.checkBoolean(
            row.countTowardsAllowedQuantity,
            "countTowardsAllowedQuantity",
          ),
          commonTool: utils.checkBoolean(row.commonTool, "commonTool"),
          specialToolId: utils.checkSpecialTool(
            row.specialToolId,
            specialToolHash,
            "specialToolId",
          ),
        })),
      });

      console.log(
        `Added ${newItems.length} tools to the database :`,
        addedTools,
      );

      const tools = await prisma.tool.findMany();

      reply.status(200).send({
        data: { tools, count: newItems.length },
      });
    });
  } catch (e) {
    console.log(e);
    if (
      tempFilePath &&
      fs.existsSync(tempFilePath) &&
      tempFilePath !== defaultImagePath
    ) {
      fs.unlinkSync(tempFilePath);
      console.log(
        `Deleted uploaded file due to error in creation of tools. Filepath: ${tempFilePath}`,
      );
    }

    if (e instanceof PrismaClientKnownRequestError) {
      if (
        e.code === "P2002" &&
        Array.isArray(e.meta?.target) &&
        e.meta.target.includes("name")
      ) {
        handleServerError(reply, ERRORS.toolExists);
        return;
      }
    } else if (e instanceof PrismaClientValidationError) {
      handleServerError(reply, ERRORS.validationError);
      return;
    }

    handleServerError(reply, e);
  }
};

export const deleteTools = async (
  request: FastifyRequest<{
    Body: { ids: number[] };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { ids } = request.body;

    const imagesToDelete = await prisma.tool.findMany({
      where: {
        id: {
          in: ids,
        },
        NOT: {
          OR: [{ imagePath: defaultImagePath }, { imagePath: "" }],
        },
      },
      select: {
        imagePath: true,
      },
    });

    console.log("Found images to delete:", imagesToDelete);

    await prisma.$transaction(async (prisma) => {
      await prisma.transactionTool.deleteMany({
        where: {
          toolId: {
            in: ids,
          },
        },
      });

      const transactionsToDelete = await prisma.transaction.findMany({
        where: {
          NOT: {
            tools: {
              some: {},
            },
          },
        },
      });

      await prisma.transaction.deleteMany({
        where: {
          id: {
            in: transactionsToDelete.map((transaction) => transaction.id),
          },
        },
      });

      await prisma.teamTool.deleteMany({
        where: {
          toolId: {
            in: ids,
          },
        },
      });

      const tools = await prisma.tool.deleteMany({
        where: {
          id: {
            in: ids,
          },
        },
      });

      imagesToDelete.forEach((image) => {
        const filePath = path.join(__dirname, "../..", image.imagePath);

        if (fs.existsSync(filePath) && image.imagePath !== defaultImagePath) {
          fs.unlinkSync(filePath);
          console.log(`Deleted image ${image.imagePath}`);
        }
      });

      console.log(`Deleted ${ids.length} tools from the database :`, tools);

      reply.status(200).send({
        data: tools,
      });
    });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const editTool = async (
  request: FastifyRequest<{
    Params: { id: string };
    Body: ToolUpdateDto;
  }>,
  reply: FastifyReply,
) => {
  const fields: Record<string, string> = {};
  let uploadedFile: MultipartFile | undefined;
  let filePath: string | undefined;

  try {
    const { id } = request.params;

    const parts = request.parts();
    for await (const part of parts) {
      if (part.type === "file") {
        imageSchema.validate(part);

        uploadedFile = part;

        const file = uploadedFile.file;
        const fileName = uuidv4();
        const extension = path.extname(uploadedFile.filename);

        const uploadFolder = path.join(__dirname, "../../uploads/tools");
        if (!fs.existsSync(uploadFolder)) {
          fs.mkdirSync(uploadFolder, { recursive: true });
        }

        filePath = path.join(uploadFolder, `${fileName}${extension}`);
        const writeStream = fs.createWriteStream(filePath);
        file.pipe(writeStream);

        await new Promise<void>((resolve, reject) => {
          writeStream.on("finish", () => resolve());
          writeStream.on("error", (err) => reject(err));
        });

        fields["imagePath"] = path.join(
          "uploads/tools",
          `${fileName}${extension}`,
        );
        console.log(`File uploaded to ${filePath}`);
      } else {
        fields[part.fieldname] = await part.value.toString();
      }
    }

    const {
      name,
      specialToolId,
      commonTool,
      countTowardsAllowedQuantity,
      description,
      quantity,
      imagePath,
    } = fields;
    toolSchema.validate({
      name,
      specialToolId,
      commonTool,
      description,
      quantity,
    });

    const oldImagePath = await prisma.tool.findUnique({
      where: {
        id: parseInt(id, 10),
      },
      select: {
        imagePath: true,
      },
    });

    const tool = await prisma.tool.update({
      where: {
        id: parseInt(id, 10),
      },
      data: {
        name,
        specialToolId:
          specialToolId === "" ? null : parseInt(specialToolId, 10),
        commonTool: commonTool === "true",
        countTowardsAllowedQuantity: countTowardsAllowedQuantity === "true",
        description,
        quantity: parseInt(quantity, 10),
        imagePath: uploadedFile ? `${imagePath}` : oldImagePath.imagePath,
      },
    });
    console.log(`Edited tool ${id} in the database :`, tool);

    if (
      imagePath &&
      fs.existsSync(oldImagePath.imagePath) &&
      oldImagePath.imagePath !== defaultImagePath
    ) {
      fs.unlinkSync(oldImagePath.imagePath);
      console.log(`Deleted old image ${oldImagePath.imagePath}`);
    }

    reply.status(200).send({
      data: tool,
    });
  } catch (e) {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(
        `Deleted uploaded image due to error in edit. File path: ${filePath}`,
      );
    }

    if (e instanceof PrismaClientKnownRequestError) {
      if (
        e.code === "P2002" &&
        Array.isArray(e.meta?.target) &&
        e.meta.target.includes("name")
      ) {
        handleServerError(reply, ERRORS.toolExists);
        return;
      }
    }

    handleServerError(reply, e);
  }
};

export const getToolColumns = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const columns = await prisma.$queryRaw`
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'Tool' AND column_name NOT IN ('id', 'createdAt', 'updatedAt', 'imagePath');`;

    reply.status(200).send({ data: columns });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getAllRentedTools = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const activeRentals = await prisma.activeRental.findMany({
      include: {
        tool: true,
        transaction: {
          include: {
            team: true,
            user: true,
          },
        },
      },
      orderBy: {
        rentedAt: "desc",
      },
    });

    reply.status(200).send({ data: activeRentals });
  } catch (e) {
    handleServerError(reply, e);
  }
};
