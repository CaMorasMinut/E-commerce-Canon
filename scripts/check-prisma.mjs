#!/usr/bin/env node
import prisma from '../src/lib/prisma.js';

async function main() {
  try {
    console.log('Conectando a Prisma...');
    // Intenta leer algunos usuarios (si la tabla existe)
    const users = await prisma.user.findMany({ take: 5 });
    console.log('Consulta OK — usuarios obtenidos:', users.length);
    if (users.length > 0) console.dir(users, { depth: 2 });
  } catch (err) {
    console.error('Error al consultar Prisma:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
