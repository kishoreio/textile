import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useSidebar } from "@/contexts/SidebarContext"
import { useAuth } from "@/contexts/AuthContext"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Settings, LogOut } from "lucide-react"
import { Link, useRouter } from "@tanstack/react-router"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Sprout,
    Factory,
    Scissors,
    ShirtIcon,
    PackageCheck,
    Truck,
    Recycle,
    TreeDeciduous,
    BarChart3,
    Fingerprint,
    Puzzle
} from "lucide-react"

interface SidebarProps {
    className?: string
}

interface NavItem {
    title: string
    icon: React.ElementType
    href: string
    badge?: string
    isActive?: boolean
}

const navigationItems: NavItem[] = [
    {
        title: "Raw Material",
        icon: Sprout,
        href: "/raw-material"
    },
    {
        title: "Processing",
        icon: Factory,
        href: "/processing"
    },
    {
        title: "Fabric Mills",
        icon: Scissors,
        href: "/fabric-mills"
    },
    {
        title: "Garment Making",
        icon: ShirtIcon,
        href: "/garment-making"
    },
    {
        title: "Finished Product",
        icon: PackageCheck,
        href: "/finished-product"
    },
    {
        title: "Logistics & Distribution",
        icon: Truck,
        href: "/logistics-and-distribution"
    },
    {
        title: "Usage Phase",
        icon: Recycle,
        href: "/usage-phase"
    },
    {
        title: "End of Life",
        icon: TreeDeciduous,
        href: "/end-of-life"
    },
    {
        title: "Cross-cutting KPI",
        icon: BarChart3,
        href: "/cross-cutting-kpi"
    },
    {
        title: "Identifier",
        icon: Fingerprint,
        href: "/identifier"
    },
    {
        title: "Integrations",
        icon: Puzzle,
        href: "/integrations"
    }
]

// Removed bottom items as we're using dropdown menu instead

export function Sidebar({ className }: SidebarProps) {
    const { isCollapsed } = useSidebar()
    const router = useRouter()
    const { logout } = useAuth()

    const handleLogout = () => {
        logout()
        router.navigate({ to: '/login' })
    }

    const handleAccountSettings = () => {
        console.log("Navigate to account settings")
    }

    const SidebarItem = ({ item }: { item: NavItem }) => {
        const Icon = item.icon
        const content = (
            <Link
                to={item.href}
                className={cn(
                    "flex items-center gap-3 rounded-md text-sm transition-all duration-200 overflow-hidden whitespace-nowrap",
                    item.isActive
                        ? "bg-[#eeeeee] text-black"
                        : "text-[#666666] hover:bg-[#f5f5f5] hover:text-black",
                    isCollapsed ? "w-10 h-10 p-0 mx-auto justify-center" : "w-full px-3 py-2"
                )}
            >
                <Icon className={cn(
                    "h-[18px] w-[18px] shrink-0",
                    item.isActive ? "text-black" : "text-[#666666]"
                )} />
                {!isCollapsed && (
                    <>
                        <span className="flex-1">{item.title}</span>
                        {item.badge && (
                            <span className="ml-auto text-xs text-[#666666]">
                                {item.badge}
                            </span>
                        )}
                    </>
                )}
            </Link>
        )

        if (isCollapsed) {
            return (
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            {content}
                        </TooltipTrigger>
                        <TooltipContent side="right" className="ml-2">
                            <p>{item.title}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            )
        }

        return content
    }

    const { user } = useAuth()

    return (
        <aside className={cn(
            "bg-[#fafafa] border-r border-[#eaeaea] flex h-full flex-col transition-all duration-300 overflow-hidden",
            isCollapsed ? "w-[60px]" : "w-[260px]",
            className
        )}>
            {/* Logo */}
            <div className="flex items-center h-[60px] px-3 border-b border-[#eaeaea]">
                <div className={cn(
                    "flex items-center transition-all duration-300",
                    isCollapsed && "justify-center w-full"
                )}>
                    <img
                        src={isCollapsed ? "/logo.png" : "/logo-black.png"}
                        alt="logo"
                        className={cn(
                            "transition-all duration-300 object-contain",
                            isCollapsed ? "h-9 w-9" : "h-8 w-[130px]"
                        )}
                    />
                </div>
            </div>

            {/* Main Navigation */}
            <div className="flex-1 py-3 px-2 overflow-hidden">
                <nav className="space-y-0.5 w-full">
                    {navigationItems.map((item) => (
                        <SidebarItem key={item.href} item={item} />
                    ))}
                </nav>
            </div>

            {/* Bottom Section */}
            <div className="p-2">
                {/* User Profile with Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className={cn(
                            "w-full flex items-center gap-3 rounded-lg transition-colors outline-none bg-[#f3f3f3]",
                            isCollapsed ? "justify-center p-2" : "px-3 py-2.5 hover:bg-[#efefef]"
                        )}>
                            {!isCollapsed ? (
                                <>
                                    <Avatar className="h-7 w-7">
                                        <AvatarFallback className="bg-[#333333] text-white text-sm">
                                            {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0 text-left">
                                        <p className="text-sm text-black truncate">
                                            {user?.name}
                                        </p>
                                        <p className="text-xs text-[#666666] truncate">
                                            {user?.role}
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <Avatar className="h-7 w-7">
                                    <AvatarFallback className="bg-[#333333] text-white text-sm">
                                        {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
                                    </AvatarFallback>
                                </Avatar>
                            )}
                        </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" side="right" sideOffset={8} className="w-48">
                        <DropdownMenuItem onClick={handleAccountSettings} className="text-sm cursor-pointer py-1.5 px-2">
                            <Settings className="mr-2 h-4 w-4" />
                            Account Settings
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-[#eaeaea]" />
                        <DropdownMenuItem
                            onClick={handleLogout}
                            className="text-sm cursor-pointer py-1.5 px-2 text-red-500 focus:text-red-500"
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Logout
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </aside>
    )
}
