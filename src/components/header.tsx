import * as React from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PanelLeft } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "@tanstack/react-router"
import { useSidebar } from "@/contexts/SidebarContext"
import { Button } from "@/components/ui/button"

export function Header() {
    const { user, logout } = useAuth()
    const router = useRouter()
    const { toggleSidebar } = useSidebar()

    const handleAccountSettings = () => {
        console.log("Navigate to account settings")
    }

    const handleLogout = () => {
        logout()
        router.navigate({ to: '/login' })
    }

    return (
        <header className="bg-white border-b border-[#eaeaea] flex h-[60px] items-center px-4">
            {/* Left Section - Panel Icon + Breadcrumb */}
            <div className="flex items-center gap-3">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleSidebar}
                    className="p-1.5 hover:bg-gray-50"
                >
                    <PanelLeft className="h-4 w-4 text-gray-500" />
                </Button>

                <div className="flex items-center gap-1.5 text-sm">
                    {router.state.location.pathname.split('/').filter(Boolean).map((segment, index, arr) => {
                        const formattedSegment = segment
                            .split('-')
                            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                            .join(' ');

                        return (
                            <React.Fragment key={segment}>
                                <span className="text-gray-900">{formattedSegment}</span>
                                {index < arr.length - 1 && <span className="text-gray-400">/</span>}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>
        </header>
    )
}
