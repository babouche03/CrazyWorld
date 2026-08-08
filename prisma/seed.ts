import "dotenv/config"
import { PrismaClient } from "../src/generated/prisma/client"
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
})
const prisma = new PrismaClient({ adapter })

async function main() {
  const categories = [
    {
      name: "动物",
      slug: "animals",
      icon: "🐾",
      sortOrder: 1,
      children: [
        { name: "猫", slug: "cats", icon: "🐱", sortOrder: 1 },
        { name: "狗", slug: "dogs", icon: "🐶", sortOrder: 2 },
        { name: "鸟", slug: "birds", icon: "🐦", sortOrder: 3 },
        { name: "鱼", slug: "fish", icon: "🐟", sortOrder: 4 },
        { name: "其他动物", slug: "other-animals", icon: "🦊", sortOrder: 5 },
      ],
    },
    {
      name: "植物",
      slug: "plants",
      icon: "🌿",
      sortOrder: 2,
      children: [
        { name: "树", slug: "trees", icon: "🌳", sortOrder: 1 },
        { name: "花", slug: "flowers", icon: "🌸", sortOrder: 2 },
        { name: "草", slug: "grass", icon: "🌱", sortOrder: 3 },
        { name: "其他植物", slug: "other-plants", icon: "🌵", sortOrder: 4 },
      ],
    },
    {
      name: "建筑",
      slug: "buildings",
      icon: "🏠",
      sortOrder: 3,
      children: [
        { name: "房子", slug: "houses", icon: "🏡", sortOrder: 1 },
        { name: "城堡", slug: "castles", icon: "🏰", sortOrder: 2 },
        { name: "塔", slug: "towers", icon: "🗼", sortOrder: 3 },
        { name: "其他建筑", slug: "other-buildings", icon: "🏗️", sortOrder: 4 },
      ],
    },
    {
      name: "幻想",
      slug: "fantasy",
      icon: "🦄",
      sortOrder: 4,
      children: [
        { name: "怪兽", slug: "monsters", icon: "👾", sortOrder: 1 },
        { name: "外星生物", slug: "aliens", icon: "👽", sortOrder: 2 },
        { name: "龙", slug: "dragons", icon: "🐉", sortOrder: 3 },
        { name: "其他幻想", slug: "other-fantasy", icon: "✨", sortOrder: 4 },
      ],
    },
    {
      name: "人物",
      slug: "characters",
      icon: "👤",
      sortOrder: 5,
      children: [
        { name: "卡通角色", slug: "cartoon", icon: "🤖", sortOrder: 1 },
        { name: "像素角色", slug: "pixel-character", icon: "🕹️", sortOrder: 2 },
        { name: "其他人物", slug: "other-characters", icon: "🧑", sortOrder: 3 },
      ],
    },
  ]

  console.log("开始创建分类数据...")

  for (const parent of categories) {
    const { children, ...parentData } = parent
    const createdParent = await prisma.category.upsert({
      where: { slug: parentData.slug },
      update: parentData,
      create: parentData,
    })

    for (const child of children) {
      await prisma.category.upsert({
        where: { slug: child.slug },
        update: { ...child, parentId: createdParent.id },
        create: { ...child, parentId: createdParent.id },
      })
    }

    console.log(`  ✓ ${parentData.name} (${children.length} 子分类)`)
  }

  console.log("分类数据创建完成!")
  await prisma.$disconnect()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
