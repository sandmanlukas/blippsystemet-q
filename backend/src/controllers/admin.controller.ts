import { handleServerError } from "../helpers/errors.helper";
import { prisma } from "../utils";
import { FastifyReply, FastifyRequest } from "fastify";

import fs from "fs";
import path from "path";

const deleteFilesExcept = (directory: string, exception: string = "") => {
  fs.readdir(directory, (err, files) => {
    if (err) throw err;
    files.forEach((file) => {
      if (file !== exception) {
        fs.unlink(path.join(directory, file), (err) => {
          if (err) throw err;
        });
      }
    });
  });
};

export const resetDatabase = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    await prisma.$transaction(async (prisma) => {
      const rentedTools = await prisma.teamTool.groupBy({
        by: ["id", "toolId"],
        _sum: {
          quantity: true,
        },
      });

      for (const tool of rentedTools) {
        await prisma.tool.update({
          where: { id: tool.toolId },
          data: { quantity: { increment: tool._sum.quantity } },
        });
      }

      await prisma.teamTool.deleteMany({});
      await prisma.activeRental.deleteMany({});
      await prisma.transactionTool.deleteMany({});
      await prisma.transaction.deleteMany({});
      await prisma.renter.deleteMany({});
      await prisma.wishTransactionRemark.deleteMany({});
      await prisma.wishTransaction.deleteMany({});
      await prisma.loanedWish.deleteMany({});
      await prisma.wish.deleteMany({});
      await prisma.team.deleteMany({});
      await prisma.user.deleteMany({});

      deleteFilesExcept(
        path.join(__dirname, "../../uploads/tools"),
        "missing_tool.jpg",
      );
      deleteFilesExcept(path.join(__dirname, "../../uploads/wishes"));

      reply.status(200).send({ message: "Databasen har rensats." });
    });
  } catch (e) {
    handleServerError(reply, e);
  }
};
