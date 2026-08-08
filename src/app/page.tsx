import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { ArtworkCard } from "@/components/artwork/ArtworkCard"
import { Button } from "@/components/ui/button"
import { Palette, ArrowRight } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const [categories, hotArtworks] = await Promise.all([
    prisma.category.findMany({
      where: { parentId: null },
      include: {
        children: {
          orderBy: { sortOrder: "asc" },
          take: 5,
        },
      },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.artwork.findMany({
      where: { isListed: true },
      orderBy: { likeCount: "desc" },
      take: 12,
      include: {
        creator: { select: { id: true, username: true, avatar: true } },
        category: { select: { name: true } },
      },
    }),
  ])

  return (
    <div>
      <section className="bg-gradient-to-b from-primary/10 to-background py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">欢迎来到 CrazyWorld</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            创造、收藏、交易你的数字作品，构建独一无二的个人世界
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/create">
              <Button size="lg">
                <Palette className="w-5 h-5 mr-2" />
                开始创作
              </Button>
            </Link>
            <Link href="/market">
              <Button size="lg" variant="outline">
                探索市场
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold mb-6">探索分类</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/market/${cat.id}`}
              className="p-4 rounded-xl border hover:border-primary hover:shadow-md transition-all group"
            >
              <div className="text-3xl mb-2">{cat.icon}</div>
              <div className="font-semibold group-hover:text-primary">{cat.name}</div>
              <div className="text-sm text-muted-foreground">
                {cat.children.map((c) => c.name).join(" · ")}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">热门作品</h2>
          <Link href="/market">
            <Button variant="ghost">
              查看更多 <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
        {hotArtworks.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Palette className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>还没有作品，成为第一个创作者吧！</p>
            <Link href="/create">
              <Button className="mt-4">开始创作</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {hotArtworks.map((artwork) => (
              <ArtworkCard key={artwork.id} artwork={artwork} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
