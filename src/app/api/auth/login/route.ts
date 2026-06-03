import { getSession } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();
    if (!password) return NextResponse.json({ error: "密码不能为空" }, { status: 400 });

    const admin = await prisma.admin.findUnique({ where: { username: "admin" } });
    if (!admin) return NextResponse.json({ error: "管理员账号不存在" }, { status: 401 });

    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) return NextResponse.json({ error: "密码错误" }, { status: 401 });

    const session = await getSession();
    session.isAdmin = true;
    session.adminId = admin.id;
    await session.save();

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
