import { prisma } from "@/lib/prisma"
import { ArtworkCard } from "@/components/artwork/ArtworkCard"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categoryId: string }>
}) {
  const { categoryId } = await params

  const [category, artworks] = await Promise.all([
    prisma.category.findUnique({
      where: { id: categoryId },
      include: { parent: true },
    }),
    prisma.artwork.findMany({
      where: { categoryId, isListed: true },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: {
        creator: { select: { id: true, username: true, avatar: true } },
        category: { select: { name: true } },
      },
    }),
  ])

  if (!category) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">分类不存在</h1>
        <Link href="/market">
          <Button>返回市场</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/market">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          {category.parent && (
            <Link href={`/market/${category.parent.id}`} className="text-sm text-muted-foreground hover:underline">
              {category.parent.name}
            </Link>
          )}
          <h1 className="text-3xl font-bold">{category.name}</h1>
        </div>
      </div>

      {artworks.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p>该分类下还没有作品</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {artworks.map((artwork) => (
            <ArtworkCard key={artwork.id} artwork={artwork} />
          ))}
        </div>
      )}
    </div>
  )
}
