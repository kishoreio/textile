import { createFileRoute } from '@tanstack/react-router'
import { GarmentMakingPage } from '../../pages/GarmentMaking'

export const Route = createFileRoute('/_authenticated/garment-making')({
    component: GarmentMakingPage,
})



