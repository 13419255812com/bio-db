import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const link = await prisma.dataLink.update({
    where: { id: params.id },
    data: { clickCount: { increment: 1 } },
    select: { url: true },
  });
  return NextResponse.json({ url: link.url });
}
