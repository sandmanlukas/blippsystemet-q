import fs from "fs";

import { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../utils";
import { AppError, ERRORS, handleServerError } from "../helpers/errors.helper";
import * as JWT from "jsonwebtoken";
import { utils } from "../utils";
import { STANDARD } from "../constants/requests";
import {
  AuthUserEdit,
  UserCreate,
  UserEdit,
  UserLogin,
  UserSignup,
} from "../schemas/User";
import {
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
} from "@prisma/client/runtime/library";
import { AuthRole, Prisma } from "@blipp/db";

export const login = async (
  request: FastifyRequest<{
    Body: UserLogin;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { username, password } = request.body;

    const user = await prisma.auth.findUnique({ where: { username } });
    if (!user) {
      return reply
        .code(ERRORS.userNotExists.statusCode)
        .send({ message: ERRORS.userNotExists.message });
    }

    const checkPass = await utils.compareHash(user.password, password);

    if (!checkPass) {
      return reply
        .code(ERRORS.userCredError.statusCode)
        .send({ message: ERRORS.userCredError.message });
    }

    const token = JWT.sign(
      {
        id: user.id,
        username: user.username,
      },
      process.env.APP_JWT_SECRET as string,
      { expiresIn: "3d" },
    );

    delete user.password;
    return reply.code(STANDARD.OK.statusCode).send({
      data: {
        token,
        user,
      },
    });
  } catch (err) {
    return handleServerError(reply, err);
  }
};

export const signUp = async (
  request: FastifyRequest<{
    Body: UserSignup;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { username, password, role } = request.body;
    const user = await prisma.auth.findUnique({ where: { username } });
    if (user) {
      return reply
        .code(ERRORS.userExists.statusCode)
        .send({ message: ERRORS.userExists.message });
    }

    const hashPass = await utils.genSalt(10, password);
    const createUser = await prisma.auth.create({
      data: {
        username,
        password: String(hashPass),
        role,
      },
    });

    if (role === "GARDVAR" || role === "KLADCHEF") {
      const user = await prisma.user.findFirst({
        where: {
          role: role,
        },
      });

      if (!user) {
        await prisma.user.create({
          data: {
            name: role === "GARDVAR" ? "Gårdvar" : "Klädchef",
            role: role,
          },
        });
      }
    }

    const token = JWT.sign(
      {
        id: createUser.id,
        username: createUser.username,
      },
      process.env.APP_JWT_SECRET as string,
      { expiresIn: "3d" },
    );

    delete createUser.password;

    return reply.code(STANDARD.OK.statusCode).send({
      data: {
        token,
        user: createUser,
      },
    });
  } catch (err) {
    return handleServerError(reply, err);
  }
};

export const getAuthUsers = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const users = await prisma.auth.findMany();
    return reply.code(STANDARD.OK.statusCode).send({ data: users });
  } catch (err) {
    return handleServerError(reply, err);
  }
};

export const getUsers = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const sortOrder = ["CCC", "GARDVAR", "KLADCHEF"];

    const users = await prisma.user.findMany();
    const sortedUsers = users.sort((a, b) => {
      const indexA = sortOrder.indexOf(a.role);
      const indexB = sortOrder.indexOf(b.role);
      return (
        (indexA === -1 ? Infinity : indexA) -
        (indexB === -1 ? Infinity : indexB)
      );
    });

    return reply.code(STANDARD.OK.statusCode).send({ data: sortedUsers });
  } catch (err) {
    return handleServerError(reply, err);
  }
};
export const getUserById = async (
  request: FastifyRequest<{
    Params: { id: string };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;
    const user = await prisma.user.findUnique({
      where: {
        id,
      },
    });

    if (!user) {
      handleServerError(reply, ERRORS.userNotExists);
      return;
    }

    return reply.code(STANDARD.OK.statusCode).send({ data: user });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const getUserByRole = async (
  request: FastifyRequest<{
    Params: { role: "GARDVAR" | "KLADCHEF" };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { role } = request.params;
    const user = await prisma.user.findFirst({
      where: {
        role: role,
      },
    });

    if (!user) {
      handleServerError(reply, ERRORS.userNotExists);
      return;
    }

    return reply.code(STANDARD.OK.statusCode).send({ data: user });
  } catch (e) {
    handleServerError(reply, e);
  }
};

export const addUser = async (
  request: FastifyRequest<{
    Body: UserCreate;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { name, role } = request.body;
    const user = await prisma.user.create({
      data: {
        name,
        role,
      },
    });

    console.log(`Added ${name} to the database :`, user);

    reply.status(200).send({
      data: user,
    });
  } catch (e) {
    if (e instanceof PrismaClientKnownRequestError) {
      if (
        e.code === "P2002" &&
        Array.isArray(e.meta?.target) &&
        e.meta.target.includes("name")
      ) {
        handleServerError(reply, ERRORS.userExists);
        return;
      }
    }

    return handleServerError(reply, e);
  }
};

export const addSeveralUsers = async (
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
      await prisma.user.createMany({
        data: newItems.map((row) => ({
          name: row.name.trim(),
          role: utils.checkUserRole(row.role, "role"),
        })),
      });

      const users = await prisma.user.findMany();

      reply.status(200).send({
        data: { users, count: newItems.length },
      });
    });
  } catch (e) {
    console.log(e);
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      fs.unlinkSync(tempFilePath);
      console.log(
        `Deleted uploaded file due to error in creation of users. Filepath: ${tempFilePath}`,
      );
    }

    if (e instanceof PrismaClientKnownRequestError) {
      if (
        e.code === "P2002" &&
        Array.isArray(e.meta?.target) &&
        e.meta.target.includes("name")
      ) {
        handleServerError(reply, ERRORS.userExists);
        return;
      }
    } else if (e instanceof PrismaClientValidationError) {
      handleServerError(reply, ERRORS.validationError);
      return;
    }

    handleServerError(reply, e);
  }
};

export const deleteUsers = async (
  request: FastifyRequest<{
    Body: { ids: string[] };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { ids } = request.body;

    await prisma.$transaction(async (prisma) => {
      const transactions = await prisma.transaction.findMany({
        where: {
          user: { id: { in: ids } },
        },
      });

      await Promise.all(
        transactions.map((tx) =>
          prisma.transaction.update({
            where: { id: tx.id },
            data: { userId: null },
          }),
        ),
      );

      const users = await prisma.user.deleteMany({
        where: {
          id: {
            in: ids,
          },
        },
      });

      console.log(`Deleted ${ids.length} users from the database :`, users);

      reply.status(200).send({
        data: users,
      });
    });
  } catch (e) {
    return handleServerError(reply, e);
  }
};

export const deleteAuthUsers = async (
  request: FastifyRequest<{
    Body: { ids: string[] };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { ids } = request.body;

    const authUser = request["authUser"];

    await prisma.$transaction(async (prisma) => {
      const totalAdmins = await prisma.auth.count({
        where: {
          role: AuthRole.ADMIN,
        },
      });

      const adminCheck = await prisma.auth.findMany({
        where: {
          id: { in: ids },
          role: AuthRole.ADMIN,
        },
      });

      if (adminCheck.length === totalAdmins) {
        throw new AppError("Det måste finnas minst en admin kvar.", 500);
      }

      if (adminCheck.length > 0 && authUser.role !== AuthRole.ADMIN) {
        throw new AppError(
          "Admins kan inte tas bort om du inte är admin.",
          500,
        );
      }

      await prisma.auth.deleteMany({
        where: {
          id: {
            in: ids,
          },
        },
      });

      console.log(`Deleted ${ids.length} auth users from the database :`, ids);

      reply.status(200).send({
        data: ids,
      });
    });
  } catch (e) {
    return handleServerError(reply, e);
  }
};

export const editUser = async (
  request: FastifyRequest<{
    Body: UserEdit;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { id, ...data } = request.body;

    const user = await prisma.user.update({
      where: {
        id,
      },
      data,
    });

    console.log(`Edited user ${id} in the database :`, user);

    reply.status(200).send({
      data: user,
    });
  } catch (e) {
    if (e instanceof PrismaClientKnownRequestError) {
      if (
        e.code === "P2002" &&
        Array.isArray(e.meta?.target) &&
        e.meta.target.includes("name")
      ) {
        handleServerError(reply, ERRORS.userExists);
        return;
      }
    }
    return handleServerError(reply, e);
  }
};

export const editAuthUser = async (
  request: FastifyRequest<{
    Body: AuthUserEdit;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { id, username, role, password } = request.body;

    const authUser = request["authUser"];

    const data: Prisma.AuthUpdateInput = {};

    if (
      authUser.id === id &&
      authUser.role === AuthRole.ADMIN &&
      role &&
      role !== AuthRole.ADMIN
    ) {
      throw new AppError("Du kan inte byta bort din egen adminroll.", 500);
    }

    if (username) data.username = username;
    if (role) data.role = role;

    if (password) data.password = String(await utils.genSalt(10, password));

    await prisma.$transaction(async (prisma) => {
      const user = await prisma.auth.update({
        where: {
          id,
        },
        data: data,
      });

      console.log(`Edited user ${id} in the database :`, user);

      reply.status(200).send({
        data: user,
      });
    });
  } catch (e) {
    return handleServerError(reply, e);
  }
};

export const getUserColumns = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const columns = await prisma.$queryRaw`
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'User' AND column_name NOT IN ('id', 'createdAt', 'updatedAt');`;

    reply.status(200).send({ data: columns });
  } catch (e) {
    handleServerError(reply, e);
  }
};
