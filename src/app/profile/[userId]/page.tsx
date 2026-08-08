import { prisma } from "@/lib/prisma"
import { ArtworkCard } from "@/components/artwork/ArtworkCard"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Heart, Palette, ShoppingBag } from "lucide-react"
import { notFound } from "next/navigation"

export const dynamic = "force-dynamic"

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = await params

  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  if (!user) notFound()

  const [createdArtworks, ownedArtworks] = await Promise.all([
    prisma.artwork.findMany({
      where: { creatorId: userId },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        creator: { select: { id: true, username: true, avatar: true } },
        category: { select: { name: true } },
      },
    }),
    prisma.artwork.findMany({
      where: { ownerId: userId },
      orderBy: { updatedAt: "desc" },
      take: 20,
      include: {
        creator: { select: { id: true, username: true, avatar: true } },
        category: { select: { name: true } },
      },
    }),
  ])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Card className="mb-8">
        <CardContent className="flex items-center gap-6 pt-6">
          <Avatar className="w-20 h-20">
            <AvatarImage src={user.avatar ?? ""} />
            <AvatarFallback className="text-2xl">
              {user.username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{user.username}</h1>
            <div className="flex items-center gap-4 mt-2 text-muted-foreground">
              <span className="flex items-center gap-1">
                <Palette className="w-4 h-4" /> 创作 {createdArtworks.length} 个作品
              </span>
              <span className="flex items-center gap-1">
                <ShoppingBag className="w-4 h-4" /> 拥有 {ownedArtworks.length} 个作品
              </span>
            </div>
          </div>
          <div className="text-2xl font-bold">{user.coinBalance} 🪙</div>
        </CardContent>
      </Card>

      <div className="space-y-8">
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Palette className="w-5 h-5" /> 创作的作品
          </h2>
          {createdArtworks.length === 0 ? (
            <p className="text-muted-foreground">还没有创作任何作品</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {createdArtworks.map((artwork) => (
                <ArtworkCard key={artwork.id} artwork={artwork} />
              ))}
            </div>
          )}
        </div>

        <Separator />

        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" /> 拥有的作品
          </h2>
          {ownedArtworks.length === 0 ? (
            <p className="text-muted-foreground">还没有收藏任何作品</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {ownedArtworks.map((artwork) => (
                <ArtworkCard key={artwork.id} artwork={artwork} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
