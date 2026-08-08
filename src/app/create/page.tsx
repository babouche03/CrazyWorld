import { prisma } from "@/lib/prisma"
import { CreateForm } from "./CreateForm"

export const dynamic = "force-dynamic"

export default async function CreatePage() {
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    include: {
      children: {
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { sortOrder: "asc" },
  })

  return <CreateForm categories={JSON.parse(JSON.stringify(categories))} />
}
