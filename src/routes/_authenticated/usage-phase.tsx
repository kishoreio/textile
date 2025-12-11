import { createFileRoute } from '@tanstack/react-router'
import { UsagePhasePage } from '../../pages/UsagePhase'

export const Route = createFileRoute('/_authenticated/usage-phase')({
    component: UsagePhasePage,
})



