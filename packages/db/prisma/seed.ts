import dotenv from 'dotenv';
import path from 'path';
import { PrismaClient } from '../generated/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

dotenv.config({ path: path.resolve(__dirname, '../../../backend/.env') });

const prisma = new PrismaClient();

const utils = {
  genSalt: (saltRounds: number, value: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      bcrypt.genSalt(saltRounds, (err: Error | null, salt: string) => {
        if (err) return reject(err);
        bcrypt.hash(value, salt, (err: Error | null, hash: string) => {
          if (err) return reject(err);
          resolve(hash);
        });
      });
    });
  },
  createSHA256Hash: (data: string) => {
    const hash = crypto.createHash('sha256');
    hash.update(data);
    return hash.digest('hex');
  },
};

async function main() {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error('Missing ADMIN_PASSWORD environment variable.');
  }

  const byggcPassword = process.env.BYGGC_PASSWORD;
  if (!byggcPassword) {
    throw new Error('Missing BYGGC_PASSWORD environment variable.');
  }

  const gardvarPassword = process.env.GARDVAR_PASSWORD;
  if (!gardvarPassword) {
    throw new Error('Missing GARDVAR_PASSWORD environment variable.');
  }

  const kladchefPassword = process.env.KLADCHEF_PASSWORD;
  if (!kladchefPassword) {
    throw new Error('Missing KLADCHEF_PASSWORD environment variable.');
  }

  // Create admin only if it doesn't exist
  const admin = await prisma.auth.findUnique({ where: { username: 'admin' } });
  if (!admin) {
    const adminHashPass = await utils.genSalt(10, adminPassword);
    await prisma.auth.create({
      data: {
        username: 'admin',
        password: String(adminHashPass),
        role: 'ADMIN',
      },
    });
  }

  // Create byggc only if it doesn't exist
  const byggc = await prisma.auth.findUnique({ where: { username: 'byggc' } });
  if (!byggc) {
    const byggcHashPass = await utils.genSalt(10, byggcPassword);
    await prisma.auth.create({
      data: {
        username: 'byggc',
        password: String(byggcHashPass),
        role: 'CCC',
      },
    });
  }

  const gardvar = await prisma.auth.findUnique({ where: { username: 'gårdvar' } });
  if (!gardvar) {
    const gardvarHashPass = await utils.genSalt(10, gardvarPassword);
    await prisma.auth.create({
      data: {
        username: 'gårdvar',
        password: String(gardvarHashPass),
        role: 'GARDVAR',
      },
    });
  }

  const kladchef = await prisma.auth.findUnique({ where: { username: 'klädchef' } });
  if (!kladchef) {
    const kladchefHashPass = await utils.genSalt(10, kladchefPassword);
    await prisma.auth.create({
      data: {
        username: 'klädchef',
        password: String(kladchefHashPass),
        role: 'KLADCHEF',
      },
    });
  }

  // Create special tools (skip duplicates using createMany)
  await prisma.specialTool.createMany({
    data: [
      { name: 'Skruvdragare', commonTool: true },
      { name: 'Cirkelsåg' },
    ],
    skipDuplicates: true,
  });

  // Retrieve special tools for later use
  const specialTools = await prisma.specialTool.findMany();

  // Create tools (skip duplicates)
  await prisma.tool.createMany({
    data: [
      {
        name: 'Hammare',
        description: 'Ett kraftfullt verktyg för att slå i spikar.',
        quantity: -1,
        imagePath: '',
        commonTool: true,
      },
      {
        name: 'Skruvmejsel',
        description: 'En skruvmejsel för alla typer av skruvar.',
        quantity: 3,
        imagePath: '',
        commonTool: true,
      },
      {
        name: 'Såg',
        description: 'En robust såg för träbearbetning.',
        quantity: 8,
        imagePath: '',
        commonTool: true,
      },
      {
        name: 'Skiftnyckel',
        description: 'Ett justerbart verktyg för att dra åt muttrar och bultar.',
        quantity: 15,
        imagePath: '',
        commonTool: true,
      },
      {
        name: 'Skruvdragare 1337',
        description: 'En elektrisk skruvdragare för snabb montering.',
        quantity: 12,
        imagePath: '',
        commonTool: true,
        specialToolId: specialTools[0]?.id,
      },
      {
        name: 'Skruvdragare 420',
        description: 'En elektrisk skruvdragare för snabb montering.',
        quantity: 12,
        imagePath: '',
        commonTool: true,
        specialToolId: specialTools[0]?.id,
      },
      {
        name: 'Borrmaskin',
        description: 'En borrmaskin för att göra hål i olika material.',
        quantity: 5,
        imagePath: '',
        commonTool: false,
      },
      {
        name: 'Tång',
        description: 'En praktisk tång för att greppa och dra.',
        quantity: 0,
        imagePath: '',
        commonTool: false,
      },
      {
        name: 'Måttband',
        description: 'Ett måttband för precisa mätningar.',
        quantity: -1,
        imagePath: '',
        commonTool: false,
      },
      {
        name: 'Vattenpass',
        description: 'Ett verktyg för att kontrollera om en yta är rak.',
        quantity: 7,
        imagePath: '',
        commonTool: false,
      },
      {
        name: 'Mejsel',
        description: 'En mejsel för detaljerad trä- och stenbearbetning.',
        quantity: 2,
        imagePath: '',
        commonTool: false,
      },
    ],
    skipDuplicates: true,
  });

  // Create users (skip duplicates)
  await prisma.user.createMany({
    data: [
      { name: 'Ricky', role: 'CCC' },
      { name: 'Lukas', role: 'CC' },
      { name: 'John', role: 'CC' },
      { name: 'Jane', role: 'CC' },
      { name: "Gårdvar", role: 'GARDVAR' },
      { name: "Klädchef", role: 'KLADCHEF' },
    ],
    skipDuplicates: true,
  });

  await prisma.team.createMany({
    data: [
      {
        name: 'Ekipage 1',
        type: 'WAGON',
        allowedQuantity: 8,
        allowedRenters: 4,
        size: 1,
      },
      {
        name: 'Lösnummer 2',
        type: 'SPECIAL',
        allowedQuantity: 8,
        allowedRenters: 4,
        size: 1,
      },
    ],
    skipDuplicates: true,
  });

  const teams = await prisma.team.findMany();

  await prisma.renter.createMany({
    data: [
      {
        id: utils.createSHA256Hash(`${teams[0].id}-VC`),
        role: 'VC',
        teamName: teams[0].name,
        teamId: teams[0].id,
      },
      {
        id: utils.createSHA256Hash(`${teams[0].id}-vVC`),
        role: 'vVC',
        teamName: teams[0].name,
        teamId: teams[0].id,
      },
      {
        id: utils.createSHA256Hash(`${teams[0].id}-Extra 1`),
        role: 'Extra 1',
        teamName: teams[0].name,
        teamId: teams[0].id,
      },
      {
        id: utils.createSHA256Hash(`${teams[0].id}-Extra 2`),
        role: 'Extra 2',
        teamName: teams[0].name,
        teamId: teams[0].id,
      },
      {
        id: utils.createSHA256Hash(`${teams[1].id}-VC`),
        role: 'VC',
        teamName: teams[1].name,
        teamId: teams[1].id,
      },
      {
        id: utils.createSHA256Hash(`${teams[1].id}-vVC`),
        role: 'vVC',
        teamName: teams[1].name,
        teamId: teams[1].id,
      },
      {
        id: utils.createSHA256Hash(`${teams[1].id}-Extra 1`),
        role: 'Extra 1',
        teamName: teams[1].name,
        teamId: teams[1].id,
      },
      {
        id: utils.createSHA256Hash(`${teams[1].id}-Extra 2`),
        role: 'Extra 2',
        teamName: teams[1].name,
        teamId: teams[1].id,
      },
    ],
    skipDuplicates: true,
  });

  await prisma.wish.createMany({
    data: [
      {
        teamId: teams[0].id,
        name: 'Stenkap',
        amount: 1,
        unit: 'st',
        type: 'THING',
      },
      {
        teamId: teams[0].id,
        name: 'Skärm',
        amount: 1,
        unit: 'st',
        type: 'THING',
      },
      {
        teamId: teams[0].id,
        name: 'Klänning',
        amount: 1,
        unit: 'st',
        type: 'CLOTHES',
      },
      {
        teamId: teams[0].id,
        name: 'Särk',
        amount: 1,
        unit: 'st',
        type: 'CLOTHES',
      },
      {
        teamId: teams[1].id,
        name: 'Hjul',
        amount: 1,
        unit: 'st',
        type: 'THING',
      },
      {
        teamId: teams[1].id,
        name: 'Kugghjul',
        amount: 1,
        unit: 'st',
        type: 'THING',
      },
      {
        teamId: teams[1].id,
        name: 'Hatt',
        amount: 1,
        unit: 'st',
        type: 'CLOTHES',
      },
    ]
  });


  console.log('Seeded successfully');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });