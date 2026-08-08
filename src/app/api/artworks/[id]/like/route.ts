import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.like.findUnique({
    where: {
      userId_artworkId: {
        userId: session.user.id as string,
        artworkId: id,
      },
    },
  })

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } })
    await prisma.artwork.update({
      where: { id },
      data: { likeCount: { decrement: 1 } },
    })
    return NextResponse.json({ liked: false })
  } else {
    await prisma.like.create({
      data: {
        userId: session.user.id as string,
        artworkId: id,
      },
    })
    await prisma.artwork.update({
      where: { id },
      data: { likeCount: { increment: 1 } },
    })
    return NextResponse.json({ liked: true })
  }
}
