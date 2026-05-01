import fs from "fs";

import { TeamCommentDto, TeamDto, TeamUpdateDto } from "../schemas/Team";
import { handleServerError } from "../helpers/errors.helper";
import { prisma, utils } from "../utils";
import { Prisma } from "@blipp/db";
import { FastifyReply, FastifyRequest } from "fastify";

import { ERRORS } from "../helpers/errors.helper";
import {
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
} from "@prisma/client/runtime/library";
import { Wish } from "@blipp/db";

const defaultRenters = ["VC", "vVC"];

type WishTransactionWithWishes = Prisma.WishTransactionGetPayload<{
  include: { wishes: true; team: true; remark: true };
}>;

export const getTeams = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const teams = await prisma.team.findMany({
      orderBy: {
        name: "asc",
      },
    });
    reply.status(200).send({ data: teams });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getTeamById = async (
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
    });

    if (!team) {
      handleServerError(reply, ERRORS.teamNotExists);
      return;
    }

    reply.status(200).send({ data: team });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const addTeam = async (
  request: FastifyRequest<{
    Body: TeamDto;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { name, type, allowedQuantity, allowedRenters, size } = request.body;

    const team = await prisma.team.create({
      data: {
        name,
        type,
        allowedQuantity,
        allowedRenters,
        size,
      },
    });

    const renterNames = [];
    for (let i = 0; i < allowedRenters; i++) {
      if (i < 2) {
        renterNames.push(defaultRenters[i]);
      } else {
        renterNames.push(`Extra ${i - 1}`);
      }
    }

    await prisma.renter.createMany({
      data: renterNames.map((role) => ({
        id: utils.createSHA256Hash(`${team.id}-${role}`),
        role,
        teamName: name,
        teamId: team.id,
      })),
    });

    console.log(`Added ${name} to the database :`, team);

    reply.status(200).send({
      data: team,
    });
  } catch (e) {
    if (e instanceof PrismaClientKnownRequestError) {
      if (
        e.code === "P2002" &&
        Array.isArray(e.meta?.target) &&
        e.meta.target.includes("name")
      ) {
        handleServerError(reply, ERRORS.teamExists);
        return;
      }
    }

    handleServerError(reply, e);
  }
};

export const addTeamComment = async (
  request: FastifyRequest<{
    Body: TeamCommentDto;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { id, comment } = request.body;

    const team = await prisma.team.findUnique({
      where: {
        id,
      },
    });

    if (!team) {
      handleServerError(reply, ERRORS.teamNotExists);
      return;
    }

    await prisma.$transaction(async (prisma) => {
      const team = await prisma.team.update({
        where: {
          id,
        },
        data: {
          comment,
        },
      });

      console.log(`Added a comment to team ${id} in the database :`, comment);
      reply.status(200).send({
        data: team,
      });
    });
  } catch (e) {
    if (e instanceof PrismaClientKnownRequestError) {
      if (
        e.code === "P2002" &&
        Array.isArray(e.meta?.target) &&
        e.meta.target.includes("name")
      ) {
        handleServerError(reply, ERRORS.teamExists);
        return;
      }
    }

    handleServerError(reply, e);
  }
};

export const addSeveralTeams = async (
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
      const createdTeams = [];

      for (const row of newItems) {
        const name = row.name.trim();
        const type = utils.checkTeamType(row.type.trim(), "type");
        const allowedQuantity = utils.checkNumeric(
          row.allowedQuantity.trim(),
          1,
          "allowedQuantity",
        );
        const allowedRenters = utils.checkNumeric(
          row.allowedRenters.trim(),
          2,
          "allowedRenters",
        );
        const size = utils.checkNumeric(row.size.trim(), 1, "size");

        const team = await prisma.team.create({
          data: {
            name,
            type,
            allowedQuantity,
            allowedRenters,
            size,
          },
        });

        const renterNames = [];
        for (let i = 0; i < allowedRenters; i++) {
          if (i < 2) {
            renterNames.push(defaultRenters[i]);
          } else {
            renterNames.push(`Extra ${i - 1}`);
          }
        }

        await prisma.renter.createMany({
          data: renterNames.map((role) => ({
            id: utils.createSHA256Hash(`${team.id}-${role}`),
            role,
            teamName: team.name,
            teamId: team.id,
          })),
        });
        createdTeams.push(team);
      }

      console.log(`Added ${createdTeams.length} teams to the database`);

      reply.status(200).send({
        data: { teams: createdTeams, count: createdTeams.length },
      });
    });
  } catch (e) {
    console.log(e);
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      fs.unlinkSync(tempFilePath);
      console.log(
        `Deleted uploaded file due to error in creation of teams. Filepath: ${tempFilePath}`,
      );
    }

    if (e instanceof PrismaClientKnownRequestError) {
      if (
        e.code === "P2002" &&
        Array.isArray(e.meta?.target) &&
        e.meta.target.includes("name")
      ) {
        handleServerError(reply, ERRORS.teamExists);
        return;
      }
    } else if (e instanceof PrismaClientValidationError) {
      handleServerError(reply, ERRORS.validationError);
      return;
    }

    handleServerError(reply, e);
  }
};

export const deleteTeams = async (
  request: FastifyRequest<{
    Body: { ids: string[] };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { ids } = request.body;

    await prisma.$transaction(async (prisma) => {
      const transactionsToDelete = await prisma.transaction.findMany({
        where: {
          teamId: {
            in: ids,
          },
        },
        select: {
          id: true,
        },
      });

      await prisma.transactionTool.deleteMany({
        where: {
          transactionId: {
            in: transactionsToDelete.map((transaction) => transaction.id),
          },
        },
      });

      const teamToolsToDelete = await prisma.teamTool.findMany({
        where: {
          teamId: {
            in: ids,
          },
        },
        select: {
          toolId: true,
          quantity: true,
        },
      });

      await Promise.all(
        teamToolsToDelete.map(async (teamTool) => {
          await prisma.tool.updateMany({
            where: {
              id: teamTool.toolId,
              quantity: { not: -1 },
            },
            data: {
              quantity: {
                increment: teamTool.quantity,
              },
            },
          });
        }),
      );

      await prisma.activeRental.deleteMany({
        where: {
          transactionId: {
            in: transactionsToDelete.map((transaction) => transaction.id),
          },
        },
      });

      await prisma.teamTool.deleteMany({
        where: {
          teamId: {
            in: ids,
          },
        },
      });

      await prisma.transaction.deleteMany({
        where: {
          teamId: {
            in: ids,
          },
        },
      });

      await prisma.renter.deleteMany({
        where: {
          teamId: {
            in: ids,
          },
        },
      });

      const teams = await prisma.team.deleteMany({
        where: {
          id: {
            in: ids,
          },
        },
      });

      console.log(`Deleted ${ids.length} teams from the database :`, teams);

      reply.status(200).send({
        data: teams,
      });
    });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const deleteTeamsComments = async (
  request: FastifyRequest<{
    Body: { ids: string[] };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { ids } = request.body;

    await prisma.$transaction(async (prisma) => {
      const teams = await prisma.team.updateMany({
        where: {
          id: {
            in: ids,
          },
        },
        data: {
          comment: null,
        },
      });

      console.log(
        `Deleted ${ids.length} comments from the database. Teams:`,
        teams,
      );

      reply.status(200).send({
        data: teams,
      });
    });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const editTeam = async (
  request: FastifyRequest<{
    Body: TeamUpdateDto;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { id, ...data } = request.body;

    const team = await prisma.team.update({
      where: {
        id,
      },
      data,
    });

    const renterNames = [];
    for (let i = 0; i < data.allowedRenters; i++) {
      if (i < 2) {
        renterNames.push(defaultRenters[i]);
      } else {
        renterNames.push(`Extra ${i - 1}`);
      }
    }

    const updates = renterNames.map((role) => {
      const hashedId = utils.createSHA256Hash(`${id}-${role}`);
      return prisma.renter.upsert({
        where: {
          id: hashedId,
        },
        update: {
          role,
          teamName: data.name,
          teamId: id,
        },
        create: {
          id: hashedId,
          role,
          teamName: data.name,
          teamId: id,
        },
      });
    });

    await Promise.all(updates);

    console.log(`Edited team ${id} in the database :`, team);

    reply.status(200).send({
      data: team,
    });
  } catch (e) {
    console.log(e);

    if (e instanceof PrismaClientKnownRequestError) {
      if (
        e.code === "P2002" &&
        Array.isArray(e.meta?.target) &&
        e.meta.target.includes("name")
      ) {
        handleServerError(reply, ERRORS.teamExists);
        return;
      }
    }

    handleServerError(reply, e);
  }
};

export const getTeamInventory = async (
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
    });

    if (!team) {
      handleServerError(reply, ERRORS.teamNotExists);
      return;
    }

    const tools = await prisma.teamTool.findMany({
      where: {
        teamId: id,
      },
      include: {
        tool: true,
      },
      orderBy: {
        tool: {
          name: "asc",
        },
      },
    });

    reply.status(200).send({ data: tools });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getWishesInventory = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;
    const team = await prisma.team.findUnique({
      where: {
        id,
      },
    });

    if (!team) {
      handleServerError(reply, ERRORS.teamNotExists);
      return;
    }

    const thingWishes = await prisma.wish.findMany({
      where: {
        teamId: id,
        givenOut: true,
        type: "THING",
      },
      orderBy: {
        name: "asc",
      },
    });

    const clothesWishes = await prisma.wish.findMany({
      where: {
        teamId: id,
        givenOut: true,
        type: "CLOTHES",
      },
      orderBy: {
        name: "asc",
      },
    });

    reply.status(200).send({ data: { thingWishes, clothesWishes } });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getWishesTransactions = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;
    const team = await prisma.team.findUnique({
      where: {
        id,
      },
    });

    if (!team) {
      handleServerError(reply, ERRORS.teamNotExists);
      return;
    }

    const wishTransactions = await prisma.wishTransaction.findMany({
      where: {
        teamId: id,
      },
      include: { remark: true, wishes: true },
      orderBy: {
        createdAt: "asc",
      },
    });

    const thingTransactions = wishTransactions
      .map((transaction) => ({
        ...transaction,
        wishes: transaction.wishes.filter((wish) => wish.type === "THING"),
      }))
      .filter((transaction) => transaction.wishes.length > 0);

    const clothesTransactions = wishTransactions
      .map((transaction) => ({
        ...transaction,
        wishes: transaction.wishes.filter((wish) => wish.type === "CLOTHES"),
      }))
      .filter((transaction) => transaction.wishes.length > 0);

    reply
      .status(200)
      .send({ data: { thingTransactions, clothesTransactions } });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getAllWishTransactions = async (
  request: FastifyRequest<{ Querystring: { isLoan?: string } }>,
  reply: FastifyReply,
) => {
  try {
    const { isLoan } = request.query;
    const filterLoan =
      typeof isLoan !== "undefined" ? isLoan === "true" : undefined;

    const filter: Prisma.WishTransactionWhereInput = {
      ...(typeof filterLoan !== "undefined" && { isLoan: filterLoan }),
    };

    const wishTransactions = await prisma.wishTransaction.findMany({
      where: filter,
      include: { remark: true, wishes: true, team: true },
      orderBy: {
        createdAt: "asc",
      },
    });

    const groupedByTeam = wishTransactions.reduce(
      (acc, transaction) => {
        const teamName = transaction.team ? transaction.team.name : "Okänt lag";
        if (!acc[teamName]) {
          acc[teamName] = {
            thingTransactions: [],
            clothesTransactions: [],
          };
        }
        const thingWishes = transaction.wishes.filter(
          (wish: Wish) => wish.type === "THING",
        );
        const clothesWishes = transaction.wishes.filter(
          (wish: Wish) => wish.type === "CLOTHES",
        );
        if (thingWishes.length > 0) {
          acc[teamName].thingTransactions.push({
            ...transaction,
            wishes: thingWishes,
          });
        }
        if (clothesWishes.length > 0) {
          acc[teamName].clothesTransactions.push({
            ...transaction,
            wishes: clothesWishes,
          });
        }
        return acc;
      },
      {} as Record<
        string,
        {
          thingTransactions: WishTransactionWithWishes[];
          clothesTransactions: WishTransactionWithWishes[];
        }
      >,
    );

    const sortedGroupedByTeam = Object.keys(groupedByTeam)
      .sort((a, b) => a.localeCompare(b))
      .reduce(
        (acc, key) => {
          acc[key] = groupedByTeam[key];
          return acc;
        },
        {} as Record<
          string,
          {
            thingTransactions: WishTransactionWithWishes[];
            clothesTransactions: WishTransactionWithWishes[];
          }
        >,
      );

    reply.status(200).send({ data: sortedGroupedByTeam });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getAllTeamInventory = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const tools = await prisma.teamTool.findMany({
      include: {
        team: true,
        tool: true,
      },
      orderBy: {
        team: {
          name: "asc",
        },
      },
    });

    const groupedItems = tools.reduce(
      (acc, teamTool) => {
        const teamName = teamTool.team.name;
        if (!acc[teamName]) {
          acc[teamName] = {
            team: teamTool.team,
            tools: [],
            thingWishes: [],
            clothesWishes: [],
          };
        }

        acc[teamName].tools.push({
          ...teamTool,
          team: undefined,
        });

        return acc;
      },
      {} as Record<
        string,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        { team: any; tools: any[]; thingWishes: any[]; clothesWishes: any[] }
      >,
    );

    Object.values(groupedItems).forEach((group) => {
      group.tools.sort((a, b) => a.tool.name.localeCompare(b.tool.name));
    });

    const teams = await prisma.team.findMany({
      include: {
        wishes: {
          include: {
            transactions: {
              include: {
                remark: true,
              },
            },
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    teams.forEach((team) => {
      if (!groupedItems[team.name]) {
        groupedItems[team.name] = {
          team,
          tools: [],
          thingWishes: team.wishes
            .filter((w) => w.type === "THING")
            .sort((a, b) => {
              if (a.givenOut === b.givenOut) {
                return a.name.localeCompare(b.name);
              }
              return a.givenOut ? -1 : 1;
            }),
          clothesWishes: team.wishes
            .filter((w) => w.type === "CLOTHES")
            .sort((a, b) => {
              if (a.givenOut === b.givenOut) {
                return a.name.localeCompare(b.name);
              }
              return a.givenOut ? -1 : 1;
            }),
        };
      }
    });

    const sortedGroupedItems: typeof groupedItems = {};
    Object.keys(groupedItems)
      .sort((a, b) => a.localeCompare(b))
      .forEach((key) => {
        sortedGroupedItems[key] = groupedItems[key];
      });

    reply.status(200).send({ data: sortedGroupedItems });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getAllTeamWishInventory = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const team = await prisma.team.findMany({
      include: {
        wishes: {
          include: {
            transactions: {
              include: {
                remark: true,
              },
            },
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    const groupedWishes = team.reduce((acc, team) => {
      const teamName = team.name;
      if (!acc[teamName]) {
        acc[teamName] = {
          clothesWishes: team.wishes
            .filter((w) => w.type === "CLOTHES")
            .sort((a, b) => {
              if (a.givenOut === b.givenOut) {
                return a.name.localeCompare(b.name);
              }
              return a.givenOut ? -1 : 1;
            }),
          thingWishes: team.wishes
            .filter((w) => w.type === "THING")
            .sort((a, b) => {
              if (a.givenOut === b.givenOut) {
                return a.name.localeCompare(b.name);
              }
              return a.givenOut ? -1 : 1;
            }),
        };
      }
      return acc;
    }, {});

    reply.status(200).send({ data: groupedWishes });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getTeamTransactions = async (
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
    });

    if (!team) {
      handleServerError(reply, ERRORS.teamNotExists);
      return;
    }

    const transactions = await prisma.transaction.findMany({
      where: {
        teamId: id,
      },
      include: {
        tools: {
          include: {
            tool: true,
          },
        },
        renter: true,
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    reply.status(200).send({ data: transactions });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getTeamColumns = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const columns = await prisma.$queryRaw`
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'Team' AND column_name NOT IN ('id', 'createdAt', 'updatedAt');`;

    reply.status(200).send({ data: columns });
  } catch (e) {
    handleServerError(reply, e);
  }
};
