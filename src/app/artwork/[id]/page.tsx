import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Eye, ShoppingCart, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { LikeButton } from "./LikeButton";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ArtworkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const artwork = await prisma.artwork.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, username: true, avatar: true } },
      owner: { select: { id: true, username: true, avatar: true } },
      category: {
        select: {
          id: true,
          name: true,
          parent: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!artwork) notFound();

  let isLiked = false;
  if (session?.user?.id) {
    const like = await prisma.like.findUnique({
      where: {
        userId_artworkId: {
          userId: session.user.id as string,
          artworkId: id,
        },
      },
    });
    isLiked = !!like;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/market">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" /> 返回市场
        </Button>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="aspect-square bg-muted rounded-xl overflow-hidden">
          <img
            src={artwork.imageUrl}
            alt={artwork.title}
            className="w-full h-full object-contain"
            style={{ imageRendering: "pixelated" }}
          />
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {artwork.category.parent && (
                <Badge variant="outline">{artwork.category.parent.name}</Badge>
              )}
              <Badge>{artwork.category.name}</Badge>
            </div>
            <h1 className="text-3xl font-bold">{artwork.title}</h1>
          </div>

          {artwork.description && (
            <p className="text-muted-foreground">{artwork.description}</p>
          )}

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Heart className="w-4 h-4" /> {artwork.likeCount}
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Eye className="w-4 h-4" /> {artwork.viewCount}
            </span>
          </div>

          <Separator />

          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm text-muted-foreground">创作者</p>
              <Link
                href={`/profile/${artwork.creator.id}`}
                className="flex items-center gap-2 hover:underline"
              >
                <Avatar className="w-6 h-6">
                  <AvatarImage src={artwork.creator.avatar ?? ""} />
                  <AvatarFallback>
                    {artwork.creator.username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium">{artwork.creator.username}</span>
              </Link>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">拥有者</p>
              <Link
                href={`/profile/${artwork.owner.id}`}
                className="flex items-center gap-2 hover:underline"
              >
                <Avatar className="w-6 h-6">
                  <AvatarImage src={artwork.owner.avatar ?? ""} />
                  <AvatarFallback>
                    {artwork.owner.username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium">{artwork.owner.username}</span>
              </Link>
            </div>
          </div>

          <Separator />

          <div className="text-3xl font-bold">{artwork.price} 🪙</div>

          <div className="flex gap-2">
            <LikeButton artworkId={artwork.id} initialLiked={isLiked} />

            {artwork.isListed && session?.user?.id !== artwork.ownerId && (
              <Button className="flex-1">
                <ShoppingCart className="w-4 h-4 mr-2" />
                购买
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-xl font-bold mb-4">作品信息</h2>
        <Card>
          <CardContent className="grid grid-cols-2 gap-4 pt-6">
            <div>
              <p className="text-sm text-muted-foreground">创建时间</p>
              <p>{new Date(artwork.createdAt).toLocaleDateString("zh-CN")}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">更新时间</p>
              <p>{new Date(artwork.updatedAt).toLocaleDateString("zh-CN")}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">价格</p>
              <p>{artwork.price} Coin</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">状态</p>
              <p>{artwork.isListed ? "售卖中" : "已售出"}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
