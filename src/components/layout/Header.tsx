"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Palette, ShoppingBag, Home, User, LogOut, LogIn, UserPlus } from "lucide-react"

export function Header() {
  const { data: session } = useSession()

  return (
    <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Palette className="w-6 h-6 text-primary" />
          CrazyWorld
        </Link>

        <nav className="flex items-center gap-1">
          <Link href="/market">
            <Button variant="ghost" className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              市场
            </Button>
          </Link>

          {session ? (
            <>
              <Link href="/create">
                <Button variant="ghost" className="flex items-center gap-2">
                  <Palette className="w-4 h-4" />
                  创作
                </Button>
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center justify-center h-9 w-9 rounded-full hover:bg-accent transition-colors cursor-pointer">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={session.user?.image ?? ""} />
                    <AvatarFallback>
                      {session.user?.name?.charAt(0).toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <div className="px-2 py-1.5 text-sm font-semibold">{session.user?.name}</div>
                  <DropdownMenuSeparator />
                  <Link href={`/profile/${session.user?.id}`}>
                    <DropdownMenuItem className="cursor-pointer">
                      <User className="w-4 h-4 mr-2" />
                      个人主页
                    </DropdownMenuItem>
                  </Link>
                  <Link href="/home">
                    <DropdownMenuItem className="cursor-pointer">
                      <Home className="w-4 h-4 mr-2" />
                      我的家园
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-600 cursor-pointer"
                    onClick={() => signOut({ callbackUrl: "/" })}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    退出登录
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" className="flex items-center gap-2">
                  <LogIn className="w-4 h-4" />
                  登录
                </Button>
              </Link>
              <Link href="/register">
                <Button className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  注册
                </Button>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
