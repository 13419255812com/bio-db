import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.admin.findUnique({ where: { username: "admin" } });
  if (!admin) {
    const password = process.env.ADMIN_DEFAULT_PASSWORD || "admin123";
    const hashed = await bcrypt.hash(password, 10);
    await prisma.admin.create({
      data: { username: "admin", password: hashed },
    });
    console.log(`[seed] Admin created: admin / ${password}`);
  } else {
    console.log("[seed] Admin already exists, skipping.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
