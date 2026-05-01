import { TransactionDto, WishTransactionDto } from "src/schemas/Transaction";
import { AppError, ERRORS, handleServerError } from "../helpers/errors.helper";
import { prisma } from "../utils";
import { FastifyReply, FastifyRequest } from "fastify";

import "@fastify/websocket";
import { WebSocketServer } from "ws";
import { WishTransactionRemark } from "@blipp/db";

declare module "fastify" {
  interface FastifyInstance {
    websocketServer: WebSocketServer;
  }
}

async function checkToolQuantity(tools: { id: number; count: number }[]) {
  try {
    const ids = tools.map((tool) => tool.id);
    const dbTools = await prisma.tool.findMany({
      where: {
        id: {
          in: ids,
        },
      },
      select: {
        id: true,
        quantity: true,
      },
    });

    const toolQuantities = new Map(
      dbTools.map((tool) => [tool.id, tool.quantity]),
    );
    for (const { id, count } of tools) {
      const currentQuantity = toolQuantities.get(id);
      if (currentQuantity === undefined) {
        throw new Error(`Verktyg med ${id} finns inte i databasen.`);
      }
      if (currentQuantity !== -1 && currentQuantity < count) {
        const toolName = await prisma.tool.findUnique({
          //TODO: Maybe include name in first query.
          where: {
            id,
          },
          select: {
            name: true,
          },
        });
        throw new Error(
          `Otillräckligt antal verktyg för ${toolName.name}. Tillgängligt: ${currentQuantity}.`,
        );
      }
    }

    return { success: true };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

async function checkTeamToolsQuantity(
  reply: FastifyReply,
  teamId: string,
  numberOfToolsToRent: number,
) {
  try {
    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
      },
      include: {
        currentTools: {
          include: {
            tool: true,
          },
        },
      },
    });

    if (!team) {
      handleServerError(reply, ERRORS.teamNotExists);
      return;
    }

    const currentToolsCount = team.currentTools
      .filter((t) => t.tool.countTowardsAllowedQuantity)
      .reduce((acc, tool) => acc + tool.quantity, 0);
    const totalToolsAfterRenting = currentToolsCount + numberOfToolsToRent;

    if (team.allowedQuantity < totalToolsAfterRenting) {
      throw new Error(
        `Laget får max ha ${team.allowedQuantity} verktyg. De har ${currentToolsCount} och du vill lägga till ${numberOfToolsToRent}.`,
      );
    }

    return { success: true };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

async function checkTeamToolsQuantityReturn(
  reply: FastifyReply,
  teamId: string,
  tools: { id: number; count: number }[],
) {
  try {
    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
      },
      include: {
        currentTools: true,
      },
    });

    const currentTools = team.currentTools;

    if (!team) {
      handleServerError(reply, ERRORS.teamNotExists);
      return;
    }

    for (const { id, count } of tools) {
      const currentQuantity = currentTools.find(
        (tool) => tool.toolId === id,
      ).quantity;

      if (currentQuantity < count) {
        const tool = await prisma.tool.findUnique({
          where: { id },
          select: { name: true },
        });
        throw new Error(
          `Laget har bara ${currentQuantity} st ${tool.name}. Du kan inte lämna tillbaka mer än det.`,
        );
      }
    }

    return { success: true };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

async function checkTeamTools(
  reply: FastifyReply,
  teamId: string,
  tools: { id: number; count: number }[],
) {
  try {
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        currentTools: true,
      },
    });

    if (!team) {
      handleServerError(reply, ERRORS.teamNotExists);
      return;
    }

    for (const { id } of tools) {
      if (!team.currentTools.find((tool) => tool.toolId === id)) {
        const tool = await prisma.tool.findUnique({
          where: { id },
          select: { name: true },
        });
        throw new Error(
          `Laget har inte lånat något verktyg med namnet ${tool.name}.`,
        );
      }
    }

    return { success: true };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

export const getTransactions = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const transactions = await prisma.transaction.findMany({
      include: {
        team: true,
        renter: true,
        user: true,
        tools: true,
      },
    });
    reply.status(200).send({ data: transactions });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const addTransaction = async (
  request: FastifyRequest<{
    Body: TransactionDto;
  }>,
  reply: FastifyReply,
) => {
  const fastify = request.server;
  try {
    const { renterId, userId, teamId, isRenting, tools } = request.body;

    await prisma.$transaction(async (prisma) => {
      if (isRenting) {
        // Check if tools have enough quantity
        const toolQuantityResult = await checkToolQuantity(tools);
        if (!toolQuantityResult.success) {
          return reply
            .status(400)
            .send({ message: toolQuantityResult.message });
        }

        // Get tools to determine if they count towards allowed quantity
        const toolsToRent = await prisma.tool.findMany({
          where: {
            id: {
              in: tools.map((tool) => tool.id),
            },
          },
          select: {
            id: true,
            countTowardsAllowedQuantity: true,
          },
        });
        const toolsToCount = toolsToRent.filter(
          (tool) => tool.countTowardsAllowedQuantity,
        );
        const numberOfToolsToRent = Object.values(tools)
          .filter((tool) => toolsToCount.find((t) => t.id === tool.id))
          .reduce((acc, tool) => acc + tool.count, 0);

        // Check how many tools the team already has
        const teamToolsResult = await checkTeamToolsQuantity(
          reply,
          teamId,
          numberOfToolsToRent,
        );
        if (!teamToolsResult.success) {
          return reply.status(400).send({ message: teamToolsResult.message });
        }

        const transaction = await prisma.transaction.create({
          data: {
            teamId,
            renterId,
            userId,
            isRenting,
          },
        });

        for (const { id, count } of tools) {
          const tool = await prisma.tool.findUnique({ where: { id } });

          // Add the tools to the transaction
          await prisma.transactionTool.create({
            data: {
              transactionId: transaction.id,
              toolId: id,
              quantity: count,
            },
          });

          await prisma.activeRental.create({
            data: {
              toolId: id,
              transactionId: transaction.id,
              quantity: count,
            },
          });

          // Decrease quantity of tools, only for "non-infinite" tools
          if (tool.quantity !== -1) {
            const updatedTool = await prisma.tool.update({
              where: {
                id,
              },
              data: {
                quantity: tool.quantity - count,
              },
            });

            fastify.websocketServer.clients.forEach((client) => {
              if (client.readyState === 1) {
                client.send(
                  JSON.stringify({ type: "UPDATE_TOOL", data: updatedTool }),
                );
              }
            });
          }

          // Add the tools to the team
          const existingTeamTool = await prisma.teamTool.findUnique({
            where: { teamId_toolId: { teamId, toolId: id } },
          });

          if (existingTeamTool) {
            await prisma.teamTool.update({
              where: { id: existingTeamTool.id },
              data: { quantity: existingTeamTool.quantity + count },
            });
          } else {
            await prisma.teamTool.create({
              data: {
                teamId,
                toolId: id,
                quantity: count,
              },
            });
          }
        }
      } else {
        // Check if team have rented the tools
        const teamToolsResult = await checkTeamTools(reply, teamId, tools);
        if (!teamToolsResult.success) {
          return reply.status(400).send({ message: teamToolsResult.message });
        }

        // Check how many tools the team has
        const currentQuantityResults = await checkTeamToolsQuantityReturn(
          reply,
          teamId,
          tools,
        );
        if (!currentQuantityResults.success) {
          return reply
            .status(400)
            .send({ message: currentQuantityResults.message });
        }

        const transaction = await prisma.transaction.create({
          data: {
            teamId,
            renterId,
            userId,
            isRenting,
          },
        });

        for (const { id, count } of tools) {
          const tool = await prisma.tool.findUnique({ where: { id } });

          // Add the tools to the transaction
          await prisma.transactionTool.create({
            data: {
              transactionId: transaction.id,
              toolId: id,
              quantity: count,
            },
          });

          let quantityToReturn = count;
          while (quantityToReturn > 0) {
            // 1. Find an ActiveRental that still has this tool
            const activeRental = await prisma.activeRental.findFirst({
              where: {
                toolId: id,
              },
              // optional: so you return the oldest first
              orderBy: {
                id: "asc",
              },
            });

            if (!activeRental) {
              throw new AppError(
                `Det här verktyget är inte utlånat. Id: ${id}`,
                500,
              );
            }

            // 2. Compare `activeRental.quantity` with how many we still need to return
            if (activeRental.quantity <= quantityToReturn) {
              // This entire active rental record will be "used up" in the return
              await prisma.activeRental.delete({
                where: { id: activeRental.id },
              });
              quantityToReturn -= activeRental.quantity;
            } else {
              // Only part of the activeRental is returned
              await prisma.activeRental.update({
                where: { id: activeRental.id },
                data: {
                  quantity: activeRental.quantity - quantityToReturn,
                },
              });
              // Done returning the full count
              quantityToReturn = 0;
            }
          }

          // Increase quantity of tools, only for "non-infinite" tools
          if (tool.quantity !== -1) {
            const updatedTool = await prisma.tool.update({
              where: {
                id,
              },
              data: {
                quantity: tool.quantity + count,
              },
            });

            fastify.websocketServer.clients.forEach((client) => {
              if (client.readyState === 1) {
                client.send(
                  JSON.stringify({ type: "UPDATE_TOOL", data: updatedTool }),
                );
              }
            });
          }

          // Remove the tools from the team
          const existingTeamTool = await prisma.teamTool.findUnique({
            where: { teamId_toolId: { teamId, toolId: id } },
          });

          if (existingTeamTool && existingTeamTool.quantity > count) {
            await prisma.teamTool.update({
              where: { id: existingTeamTool.id },
              data: { quantity: existingTeamTool.quantity - count },
            });
          } else if (existingTeamTool && existingTeamTool.quantity === count) {
            await prisma.teamTool.delete({
              where: { id: existingTeamTool.id },
            });
          }
        }
      }
    });

    const rentedTools = await prisma.teamTool.findMany({
      where: {
        teamId: teamId,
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

    reply.status(201).send({
      message: "Transaktion skapad.",
      data: rentedTools,
    });
  } catch (e) {
    console.log(e);
    handleServerError(reply, e);
  }
};

export const addWishTransaction = async (
  request: FastifyRequest<{
    Body: WishTransactionDto;
  }>,
  reply: FastifyReply,
) => {
  const fastify = request.server;

  try {
    const { teamId, wishes, isLoan, remark } = request.body;
    let remarkTransaction: WishTransactionRemark | null = null;

    await prisma.$transaction(async (prisma) => {
      if (remark) {
        remarkTransaction = await prisma.wishTransactionRemark.create({
          data: {
            teamId,
            remark,
          },
        });
      }

      await prisma.wishTransaction.create({
        data: {
          teamId,
          wishes: { connect: wishes.map((wish) => ({ id: wish.id })) },
          isLoan,
          remarkId: remarkTransaction ? remarkTransaction.id : null,
        },
      });

      await prisma.wish.updateMany({
        where: {
          id: {
            in: wishes.map((wish) => wish.id),
          },
        },
        data: {
          givenOut: isLoan,
        },
      });

      if (isLoan) {
        await prisma.loanedWish.createMany({
          data: wishes.map((wish) => ({ wishId: wish.id })),
        });
      } else {
        await prisma.loanedWish.deleteMany({
          where: {
            wishId: {
              in: wishes.map((wish) => wish.id),
            },
          },
        });
      }
    });

    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
      },
      include: {
        wishes: {
          orderBy: {
            name: "asc",
          },
        },
      },
    });

    const { wishes: teamWishes, ...teamWithoutWishes } = team;
    const data = {
      ...teamWithoutWishes,
      clothesWishes: teamWishes.filter((w) => w.type === "CLOTHES"),
      thingWishes: teamWishes.filter((w) => w.type === "THING"),
    };

    fastify.websocketServer.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(JSON.stringify({ type: "UPDATE_WISHES", data }));
      }
    });

    reply.status(201).send({
      message: "Transaktion skapad.",
      data,
    });
  } catch (e) {
    console.log(e);
    handleServerError(reply, e);
  }
};

export const getTopTools = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const topUsedTools = await prisma.transactionTool.groupBy({
      by: ["toolId"],
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: "desc",
        },
      },
      take: 15,
    });

    const detailedTopTools = await Promise.all(
      topUsedTools.map(async (tool) => {
        const toolDetails = await prisma.tool.findUnique({
          where: { id: tool.toolId },
        });
        return {
          id: tool.toolId,
          name: toolDetails.name,
          quantity: tool._sum.quantity,
        };
      }),
    );

    reply.status(200).send({ data: detailedTopTools });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getLeastUsedTools = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const tools = await prisma.tool.findMany();

    const leastUsedTools = await prisma.transactionTool.groupBy({
      by: ["toolId"],
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: "asc",
        },
      },
    });

    const combinedTools = tools.map((tool) => {
      const usedTool = leastUsedTools.find((t) => t.toolId === tool.id);
      return {
        id: tool.id,
        name: tool.name,
        quantity: usedTool ? usedTool._sum.quantity : 0, // 0 if not rented
      };
    });

    const sortedTools = combinedTools
      .sort((a, b) => a.quantity - b.quantity)
      .slice(0, 15);
    reply.status(200).send({ data: sortedTools });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getTopTeams = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const topTeams = await prisma.team.findMany({
      select: {
        name: true,
        _count: {
          select: {
            transactions: true,
          },
        },
      },
      orderBy: {
        transactions: {
          _count: "desc",
        },
      },
      take: 10,
    });

    const formattedTeams = topTeams.map((team) => ({
      name: team.name,
      transactions: team._count.transactions,
    }));

    reply.send({ data: formattedTeams });
  } catch (error) {
    handleServerError(reply, error);
  }
};

export const getTransactionTimes = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const transactionTimes = await prisma.transaction.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    const groupedTransactions = {
      "Innan kl 9": [],
      "09:00 - 11:59": [],
      "12:00 - 14:59": [],
      "15:00 - 17:59": [],
      "18:00 - 20:59": [],
      "Efter kl 21": [],
    };

    transactionTimes.forEach((transaction) => {
      const hour = new Date(transaction.createdAt).getHours();
      if (hour < 9) {
        groupedTransactions["Innan kl 9"].push(transaction);
      } else if (hour < 12) {
        groupedTransactions["09:00 - 11:59"].push(transaction);
      } else if (hour < 15) {
        groupedTransactions["12:00 - 14:59"].push(transaction);
      } else if (hour < 18) {
        groupedTransactions["15:00 - 17:59"].push(transaction);
      } else if (hour < 21) {
        groupedTransactions["18:00 - 20:59"].push(transaction);
      } else {
        groupedTransactions["Efter kl 21"].push(transaction);
      }
    });

    const data = Object.keys(groupedTransactions).map((interval) => ({
      interval,
      transactions: groupedTransactions[interval].length,
    }));

    reply.status(200).send({ data });
  } catch (e) {
    handleServerError(reply, e);
  }
};
