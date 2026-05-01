import { SpecialToolDto, SpecialToolUpdateDto } from "../schemas/SpecialTool";
import { ERRORS, handleServerError } from "../helpers/errors.helper";
import { prisma } from "../utils";
import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";

export const getSpecialTools = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const tools = await prisma.specialTool.findMany();
    reply.status(200).send({ data: tools });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const addSpecialTool = async (
  request: FastifyRequest<{
    Body: SpecialToolDto;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { name, commonTool } = request.body;
    const tool = await prisma.specialTool.create({
      data: {
        name: name,
        commonTool: commonTool,
      },
    });

    reply.status(200).send({
      data: tool,
    });
  } catch (e) {
    console.log(e);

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

export const deleteSpecialTools = async (
  request: FastifyRequest<{
    Body: { ids: number[] };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { ids } = request.body;

    await prisma.$transaction(async (prisma) => {
      const regularToolsToDelete = await prisma.specialTool.findMany({
        where: {
          id: {
            in: ids,
          },
        },
        select: {
          tools: {
            select: {
              id: true,
            },
          },
        },
      });

      await prisma.transactionTool.deleteMany({
        where: {
          toolId: {
            in: regularToolsToDelete.flatMap((tool) =>
              tool.tools.map((t) => t.id),
            ),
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
        select: {
          id: true,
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

      await prisma.tool.deleteMany({
        where: {
          id: {
            in: regularToolsToDelete.flatMap((tool) =>
              tool.tools.map((t) => t.id),
            ),
          },
        },
      });

      const tools = await prisma.specialTool.deleteMany({
        where: {
          id: {
            in: ids,
          },
        },
      });

      console.log(
        `Deleted ${ids.length} special tools from the database :`,
        tools,
      );

      reply.status(200).send({
        data: {
          count: tools.count,
          deletedTools: regularToolsToDelete.flatMap((tool) =>
            tool.tools.map((t) => t.id),
          ),
        },
      });
    });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const editSpecialTool = async (
  request: FastifyRequest<{
    Params: { id: string };
    Body: SpecialToolUpdateDto;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;

    const { name, commonTool } = request.body;

    const tool = await prisma.specialTool.update({
      where: {
        id: parseInt(id, 10),
      },
      data: {
        name,
        commonTool,
      },
    });
    console.log(`Edited special tool ${id} in the database :`, tool);

    reply.status(200).send({
      data: tool,
    });
  } catch (e) {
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
