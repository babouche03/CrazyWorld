import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { ArtworkCard } from "@/components/artwork/ArtworkCard"
import { Button } from "@/components/ui/button"
import { ShoppingBag } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function MarketPage() {
  const [categories, artworks] = await Promise.all([
    prisma.category.findMany({
      where: { parentId: null },
      include: {
        children: {
          orderBy: { sortOrder: "asc" },
          select: { id: true, name: true, slug: true },
        },
      },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.artwork.findMany({
      where: { isListed: true },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: {
        creator: { select: { id: true, username: true, avatar: true } },
        category: { select: { name: true } },
      },
    }),
  ])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-8">
        <ShoppingBag className="w-6 h-6" />
        <h1 className="text-3xl font-bold">作品市场</h1>
      </div>

      <div className="flex gap-8">
        <aside className="w-56 shrink-0 hidden lg:block">
          <div className="sticky top-20 space-y-1">
            <h3 className="font-semibold mb-3 text-sm text-muted-foreground">全部分类</h3>
            <Link href="/market">
              <Button variant="ghost" className="w-full justify-start">全部作品</Button>
            </Link>
            {categories.map((cat) => (
              <div key={cat.id}>
                <Link href={`/market/${cat.id}`}>
                  <Button variant="ghost" className="w-full justify-start font-semibold">
                    <span className="mr-2">{cat.icon}</span>
                    {cat.name}
                  </Button>
                </Link>
                {cat.children.map((child) => (
                  <Link key={child.id} href={`/market/${child.id}`}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start pl-10 text-sm"
                    >
                      {child.name}
                    </Button>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </aside>

        <div className="flex-1">
          {artworks.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>市场还没有作品</p>
              <Link href="/create">
                <Button className="mt-4">成为第一个创作者</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {artworks.map((artwork) => (
                <ArtworkCard key={artwork.id} artwork={artwork} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
