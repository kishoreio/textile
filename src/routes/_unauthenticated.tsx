import { createFileRoute, redirect, Outlet } from '@tanstack/react-router'

// List of routes that should be accessible regardless of auth status
const PUBLIC_ROUTES = ['/final-passport']

export const Route = createFileRoute('/_unauthenticated')({
    beforeLoad: ({ location }) => {
        const savedUser = localStorage.getItem('auth_user')
        // Only redirect if user is authenticated AND trying to access a protected route
        if (savedUser && !PUBLIC_ROUTES.includes(location.pathname)) {
            throw redirect({
                to: '/',
            })
        }
    },
    component: UnauthenticatedLayout,
})

function UnauthenticatedLayout() {
    return (
        <div className="min-h-screen bg-background">
            <Outlet />
        </div>
    )
}