const { PrismaClient } = require('@prisma/client');

// Um só cliente para o projeto inteiro (como era o pool do mysql2)
const prisma = new PrismaClient();

module.exports = prisma;