"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export function LikeButton({
  artworkId,
  initialLiked,
}: {
  artworkId: string
  initialLiked: boolean
}) {
  const { data: session } = useSession()
  const router = useRouter()
  const [liked, setLiked] = useState(initialLiked)

  async function handleLike() {
    if (!session) {
      toast.error("请先登录")
      return
    }

    const res = await fetch(`/api/artworks/${artworkId}/like`, {
      method: "POST",
    })

    if (!res.ok) {
      toast.error("操作失败")
      return
    }

    setLiked(!liked)
    router.refresh()
  }

  return (
    <Button
      variant={liked ? "default" : "outline"}
      onClick={handleLike}
      className="flex items-center gap-2"
    >
      <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
      {liked ? "已点赞" : "点赞"}
    </Button>
  )
}
