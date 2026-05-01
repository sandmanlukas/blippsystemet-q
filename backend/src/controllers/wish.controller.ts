import { WishDto, wishSchema, WishUpdateDto } from "../schemas/Wish";
import { handleServerError } from "../helpers/errors.helper";
import { prisma } from "../utils";
import { FastifyReply, FastifyRequest } from "fastify";
import { MultipartFile } from "@fastify/multipart";
import { v4 as uuidv4 } from "uuid";

import fs from "fs";
import path from "path";

import { Wish } from "@blipp/db";
import { imageSchema } from "../schemas/Tool";

export const getWishes = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const teams = await prisma.team.findMany({
      include: {
        wishes: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    const data = teams.map(({ wishes, ...team }) => ({
      ...team,
      clothesWishes: wishes.filter((w) => w.type === "CLOTHES"),
      thingWishes: wishes.filter((w) => w.type === "THING"),
    }));

    reply.status(200).send({ data });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getLoanedWishes = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const wishes = await prisma.loanedWish.findMany({
      include: { wish: { include: { team: true } } },
      orderBy: {
        loanedAt: "desc",
      },
    });

    const thingWishes = wishes.filter((w) => w.wish.type === "THING");
    const clothesWishes = wishes.filter((w) => w.wish.type === "CLOTHES");

    const data = {
      thingWishes,
      clothesWishes,
    };

    reply.status(200).send({ data });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getWishesFromTeam = async (
  request: FastifyRequest<{
    Params: { id: string };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;
    const team = await prisma.team.findUnique({
      where: {
        id,
      },
      include: {
        wishes: {
          orderBy: {
            name: "asc",
          },
        },
      },
    });

    const { wishes, ...teamWithoutWishes } = team;
    const data = {
      ...teamWithoutWishes,
      clothesWishes: wishes.filter((w) => w.type === "CLOTHES"),
      thingWishes: wishes.filter((w) => w.type === "THING"),
    };

    reply.status(200).send({ data });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const addWishes = async (
  request: FastifyRequest<{
    Body: { wishes: WishDto[] };
  }>,
  reply: FastifyReply,
) => {
  try {
    const wishes: Wish[] = [];

    await prisma.$transaction(async (prisma) => {
      for (const wish of request.body.wishes) {
        const { name, teamId, amount, unit, type } = wish;

        const createdWish = await prisma.wish.create({
          data: {
            name: name.trim(),
            teamId,
            amount,
            unit: unit.trim(),
            type,
          },
        });

        wishes.push(createdWish);
        console.log(`Added ${name} to the database: `, wish);
      }
      reply.status(200).send({
        data: wishes,
        count: wishes.length,
      });
    });
  } catch (e) {
    console.error(e);

    handleServerError(reply, e);
  }
};

export const deleteWishes = async (
  request: FastifyRequest<{
    Body: { ids: string[] };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { ids } = request.body;

    const imagesToDelete = await prisma.wish.findMany({
      where: {
        id: {
          in: ids,
        },
        NOT: {
          OR: [{ imagePath: "" }],
        },
      },
      select: {
        imagePath: true,
      },
    });

    console.log("Found images to delete:", imagesToDelete);

    // TODO: Perhaps also delete the wish transaction if it has no wishes left, as well with wish transaction remark.
    await prisma.$transaction(async (prisma) => {
      await prisma.loanedWish.deleteMany({
        where: {
          wishId: {
            in: ids,
          },
        },
      });

      const wishes = await prisma.wish.deleteMany({
        where: {
          id: {
            in: ids,
          },
        },
      });

      imagesToDelete.forEach((image) => {
        const filePath = path.join(__dirname, "../..", image.imagePath);

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log(`Deleted image ${image.imagePath}`);
        }
      });

      console.log(`Deleted ${ids.length} wishes from the database :`, wishes);

      reply.status(200).send({
        data: { ids, count: ids.length },
      });
    });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const editWish = async (
  request: FastifyRequest<{
    Params: { id: string };
    Body: WishUpdateDto;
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

        const uploadFolder = path.join(__dirname, "../../uploads/wishes");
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
          "uploads/wishes",
          `${fileName}${extension}`,
        );
        console.log(`File uploaded to ${filePath}`);
      } else {
        fields[part.fieldname] = await part.value.toString();
      }
    }

    const { name, amount, unit, type, teamId, imagePath } = fields;
    wishSchema.validate({ name, amount, unit, type, teamId });

    const oldImagePath = await prisma.wish.findUnique({
      where: {
        id,
      },
      select: {
        imagePath: true,
      },
    });

    const wish = await prisma.wish.update({
      where: {
        id: id,
      },
      data: {
        name,
        amount: parseInt(amount, 10),
        unit,
        teamId,
        imagePath: uploadedFile ? imagePath : oldImagePath.imagePath,
      },
    });

    console.log(`Edited wish ${id} in the database :`, wish);

    if (imagePath && fs.existsSync(oldImagePath.imagePath)) {
      fs.unlinkSync(oldImagePath.imagePath);
      console.log(`Deleted old image ${oldImagePath.imagePath}`);
    }

    reply.status(200).send({
      data: wish,
    });
  } catch (e) {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(
        `Deleted uploaded image due to error in edit. File path: ${filePath}`,
      );
    }

    handleServerError(reply, e);
  }
};
