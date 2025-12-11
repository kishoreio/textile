import { createRootRoute, Outlet } from '@tanstack/react-router'
import { AuthProvider } from '../contexts/AuthContext'

export const Route = createRootRoute({
    component: RootLayout,
})

function RootLayout() {
    return (
        <AuthProvider>
            <div className="min-h-screen w-full">
                <Outlet />
            </div>
        </AuthProvider>
    )
}
