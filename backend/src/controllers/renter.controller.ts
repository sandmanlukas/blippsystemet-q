import { handleServerError } from "../helpers/errors.helper";
import { prisma } from "../utils";
import { FastifyReply, FastifyRequest } from "fastify";
import { ERRORS } from "../helpers/errors.helper";

export const getRenters = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const renters = await prisma.renter.findMany({
      include: {
        team: true,
      },
    });

    const sortedRenters = renters.sort((a, b) => {
      const teamNameComparison = a.team.name.localeCompare(b.team.name);
      if (teamNameComparison !== 0) return teamNameComparison;

      const aOrder =
        a.role === "VC"
          ? 0
          : a.role === "vVC"
            ? 1
            : parseInt(a.role.replace("Extra", "")) + 2; // Adjusted for dynamic Extras
      const bOrder =
        b.role === "VC"
          ? 0
          : b.role === "vVC"
            ? 1
            : parseInt(b.role.replace("Extra", "")) + 2; // Adjusted for dynamic Extras
      return aOrder - bOrder;
    });

    const rentersByTeam = sortedRenters.reduce((acc, renter) => {
      const teamId = renter.team.id;
      if (!acc[teamId]) {
        acc[teamId] = {
          team: renter.team,
          renters: [],
        };
      }
      acc[teamId].renters.push(renter);
      return acc;
    }, {});

    const limitedRenters = Object.values(rentersByTeam).flatMap(
      ({ team, renters }) => {
        const allowed = team.allowedRenters || 0;
        return renters.slice(0, allowed);
      },
    );

    reply.status(200).send({ data: limitedRenters });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getRenterById = async (
  request: FastifyRequest<{
    Params: { id: string };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;
    const renter = await prisma.renter.findUnique({
      where: {
        id,
      },
      include: {
        team: true,
      },
    });

    if (!renter) {
      handleServerError(reply, ERRORS.renterNotExists);
      return;
    }

    reply.status(200).send({ data: renter });
  } catch (e) {
    handleServerError(reply, e);
  }
};
