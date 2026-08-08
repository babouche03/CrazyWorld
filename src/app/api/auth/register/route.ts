import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const { username, email, password } = await req.json()

    if (!username || !email || !password) {
      return NextResponse.json({ error: "请填写所有字段" }, { status: 400 })
    }

    if (username.length < 2 || username.length > 20) {
      return NextResponse.json({ error: "用户名长度应为2-20个字符" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "密码至少需要6位" }, { status: 400 })
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "用户名或邮箱已被注册" },
        { status: 400 }
      )
    }

    const passwordHash = await hash(password, 12)

    await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        coinBalance: 1000,
      },
    })

    return NextResponse.json({ success: true }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}
