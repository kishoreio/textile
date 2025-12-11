import { Header } from "./header"
import { Sidebar } from "./sidebar"
import { cn } from "@/lib/utils"
import { SidebarProvider } from "@/contexts/SidebarContext"

interface LayoutProps {
    children: React.ReactNode
    className?: string
}

export function Layout({ children, className }: LayoutProps) {
    return (
        <SidebarProvider>
            <div className={cn("bg-gray-50 flex h-screen w-full", className)}>
                {/* Sidebar */}
                <Sidebar />

                {/* Main Content Area */}
                <div className="flex flex-1 flex-col overflow-hidden">
                    {/* Header */}
                    <Header />

                    {/* Page Content */}
                    <main className="flex-1 overflow-y-auto bg-white p-4">
                        <div className="bg-white rounded-lg min-h-full p-6 space-y-6">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </SidebarProvider>
    )
}
