"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { PixelEditor } from "@/components/create/PixelEditor";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  children: { id: string; name: string; slug: string }[];
}

export function CreateForm({ categories }: { categories: Category[] }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [exportedImage, setExportedImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handlePublish(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session) {
      toast.error("请先登录");
      return;
    }
    if (!exportedImage) {
      toast.error("请先绘制并导出作品");
      return;
    }

    setSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const blob = await (await fetch(exportedImage)).blob();
      const file = new File([blob], "artwork.png", { type: "image/png" });

      setUploading(true);
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      });

      if (!uploadRes.ok) {
        throw new Error("上传失败");
      }

      const { url } = await uploadRes.json();
      setUploading(false);

      const body = {
        title: formData.get("title"),
        description: formData.get("description"),
        categoryId: formData.get("categoryId"),
        price: Number(formData.get("price")),
        imageUrl: url,
      };

      const createRes = await fetch("/api/artworks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!createRes.ok) {
        const err = await createRes.json();
        throw new Error(err.error || "发布失败");
      }

      const artwork = await createRes.json();
      toast.success("作品发布成功！");
      router.push(`/artwork/${artwork.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "发布失败");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">创作新作品</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-lg font-semibold mb-4">像素画板</h2>
          <PixelEditor onExport={setExportedImage} />
          {exportedImage && (
            <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              作品已导出，可以发布了
            </div>
          )}
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>发布作品</CardTitle>
              <CardDescription>填写作品信息并发布到市场</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePublish} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">作品名称</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="给你的作品起个名字"
                    required
                    maxLength={50}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">描述</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="描述你的作品..."
                    maxLength={500}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="categoryId">分类</Label>
                  <Select name="categoryId" required>
                    <SelectTrigger>
                      <SelectValue placeholder="选择分类" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((parent) => (
                        <div key={parent.id}>
                          <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                            {parent.name}
                          </div>
                          {parent.children.map((child) => (
                            <SelectItem key={child.id} value={child.id}>
                              {child.name}
                            </SelectItem>
                          ))}
                        </div>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">价格 (🪙)</Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    min={10}
                    max={10000}
                    defaultValue={100}
                    required
                    placeholder="10 ~ 10000"
                  />
                  <p className="text-xs text-muted-foreground">
                    范围: 10 ~ 10000 Coin
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={submitting || !exportedImage}
                >
                  {(submitting || uploading) && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {uploading
                    ? "上传中..."
                    : submitting
                      ? "发布中..."
                      : "发布作品"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
