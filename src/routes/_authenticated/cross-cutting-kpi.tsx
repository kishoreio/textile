import { createFileRoute } from '@tanstack/react-router'
import { CrossCuttingKpiPage } from '../../pages/CrossCuttingKpi'

export const Route = createFileRoute('/_authenticated/cross-cutting-kpi')({
    component: CrossCuttingKpiPage,
})



