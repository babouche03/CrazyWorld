"use client"

import { useRef, useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Eraser, Trash2, Download } from "lucide-react"

const GRID_SIZE = 32
const CELL_SIZE = 16

const DEFAULT_COLORS = [
  "#000000", "#FFFFFF", "#FF0000", "#FF7700", "#FFFF00", "#00FF00",
  "#0000FF", "#7700FF", "#FF00FF", "#FFB6C1", "#A0522D", "#808080",
  "#00FFFF", "#90EE90", "#FFD700", "#8B4513",
]

export function PixelEditor({ onExport }: { onExport: (dataUrl: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [pixels, setPixels] = useState<string[][]>(() =>
    Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill("#FFFFFF"))
  )
  const [color, setColor] = useState("#000000")
  const [isErasing, setIsErasing] = useState(false)
  const [isDrawing, setIsDrawing] = useState(false)

  const drawPixel = useCallback(
    (row: number, col: number) => {
      setPixels((prev) => {
        const next = prev.map((r) => [...r])
        next[row][col] = isErasing ? "#FFFFFF" : color
        return next
      })
    },
    [color, isErasing]
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        ctx.fillStyle = pixels[r][c]
        ctx.fillRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE)
      }
    }

    ctx.strokeStyle = "#e5e5e5"
    ctx.lineWidth = 0.5
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath()
      ctx.moveTo(i * CELL_SIZE, 0)
      ctx.lineTo(i * CELL_SIZE, GRID_SIZE * CELL_SIZE)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * CELL_SIZE)
      ctx.lineTo(GRID_SIZE * CELL_SIZE, i * CELL_SIZE)
      ctx.stroke()
    }
  }, [pixels])

  function getCellFromEvent(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return null
    const scaleX = (GRID_SIZE * CELL_SIZE) / rect.width
    const scaleY = (GRID_SIZE * CELL_SIZE) / rect.height
    const col = Math.floor((e.clientX - rect.left) * scaleX / CELL_SIZE)
    const row = Math.floor((e.clientY - rect.top) * scaleY / CELL_SIZE)
    if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) return null
    return { row, col }
  }

  function handleMouseDown(e: React.MouseEvent<HTMLCanvasElement>) {
    setIsDrawing(true)
    const cell = getCellFromEvent(e)
    if (cell) drawPixel(cell.row, cell.col)
  }

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    if (!isDrawing) return
    const cell = getCellFromEvent(e)
    if (cell) drawPixel(cell.row, cell.col)
  }

  function handleMouseUp() {
    setIsDrawing(false)
  }

  function handleExport() {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL("image/png")
    onExport(dataUrl)
  }

  function handleClear() {
    setPixels(Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill("#FFFFFF")))
  }

  const canvasWidth = GRID_SIZE * CELL_SIZE
  const canvasHeight = GRID_SIZE * CELL_SIZE

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1 flex-wrap">
          {DEFAULT_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => { setColor(c); setIsErasing(false) }}
              className={`w-7 h-7 rounded-full border-2 transition-transform ${
                color === c && !isErasing ? "border-primary scale-110" : "border-border"
              }`}
              style={{ backgroundColor: c }}
              title={c}
            />
          ))}
          <div className="w-px h-7 bg-border mx-1" />
          <input
            type="color"
            value={color}
            onChange={(e) => { setColor(e.target.value); setIsErasing(false) }}
            className="w-7 h-7 rounded cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-1 ml-auto">
          <Button
            variant={isErasing ? "default" : "outline"}
            size="sm"
            onClick={() => setIsErasing(!isErasing)}
          >
            <Eraser className="w-4 h-4 mr-1" />
            橡皮
          </Button>
          <Button variant="outline" size="sm" onClick={handleClear}>
            <Trash2 className="w-4 h-4 mr-1" />
            清空
          </Button>
          <Button size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
        </div>
      </div>

      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          className="border-2 border-border rounded-lg cursor-crosshair shadow-md"
          style={{ width: "100%", maxWidth: canvasWidth, imageRendering: "pixelated" }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>

      <p className="text-center text-sm text-muted-foreground">
        {GRID_SIZE}×{GRID_SIZE} 像素画布 · 点击或拖拽绘制 · 当前: {isErasing ? "橡皮模式" : "画笔模式"}
      </p>
    </div>
  )
}
