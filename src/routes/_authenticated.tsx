import { createFileRoute, redirect, Outlet } from '@tanstack/react-router'
import { Layout } from '../components/layout'

export const Route = createFileRoute('/_authenticated')({
    beforeLoad: ({ location }) => {
        const savedUser = localStorage.getItem('auth_user')
        if (!savedUser) {
            throw redirect({
                to: '/login',
                search: {
                    redirect: location.href,
                },
            })
        }
    },
    component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
    return (
        <Layout>
            <Outlet />
        </Layout>
    )
}
