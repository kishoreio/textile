import { createFileRoute } from '@tanstack/react-router'
import { FinishedProductPage } from '../../pages/FinishedProduct'

export const Route = createFileRoute('/_authenticated/finished-product')({
    component: FinishedProductPage,
})



