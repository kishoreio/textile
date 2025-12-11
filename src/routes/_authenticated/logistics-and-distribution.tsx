import { createFileRoute } from '@tanstack/react-router'
import { LogisticsAndDistributionPage } from '../../pages/LogisticsAndDistribution'

export const Route = createFileRoute('/_authenticated/logistics-and-distribution')({
    component: LogisticsAndDistributionPage,
})



