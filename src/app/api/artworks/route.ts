import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  try {
    const { title, description, categoryId, price, imageUrl } = await req.json()

    if (!title || !categoryId || !price || !imageUrl) {
      return NextResponse.json({ error: "请填写所有必填字段" }, { status: 400 })
    }

    if (price < 10 || price > 10000) {
      return NextResponse.json({ error: "价格范围为 10 ~ 10000" }, { status: 400 })
    }

    const artwork = await prisma.artwork.create({
      data: {
        title,
        description: description || "",
        categoryId,
        price,
        imageUrl,
        creatorId: session.user.id,
        ownerId: session.user.id,
        isListed: true,
      },
    })

    return NextResponse.json(artwork, { status: 201 })
  } catch {
    return NextResponse.json({ error: "发布失败" }, { status: 500 })
  }
}
