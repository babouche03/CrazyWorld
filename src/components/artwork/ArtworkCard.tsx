import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, Eye } from "lucide-react"

interface ArtworkCardProps {
  artwork: {
    id: string
    title: string
    imageUrl: string
    price: number
    likeCount: number
    viewCount: number
    creator: { id: string; username: string; avatar: string | null }
    category: { name: string } | null
  }
}

export function ArtworkCard({ artwork }: ArtworkCardProps) {
  return (
    <Link href={`/artwork/${artwork.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
        <div className="aspect-square bg-muted relative overflow-hidden">
          <img
            src={artwork.imageUrl}
            alt={artwork.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <CardContent className="p-3">
          <h3 className="font-semibold truncate">{artwork.title}</h3>
          <div className="flex items-center justify-between mt-1">
            <span className="text-sm text-muted-foreground">
              {artwork.creator.username}
            </span>
            <Badge variant="secondary" className="text-xs">
              {artwork.price} 🪙
            </Badge>
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3" /> {artwork.likeCount}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" /> {artwork.viewCount}
            </span>
            {artwork.category && (
              <span className="ml-auto">{artwork.category.name}</span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
