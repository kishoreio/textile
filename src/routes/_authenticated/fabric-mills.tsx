import { createFileRoute } from '@tanstack/react-router'
import { FabricMillsPage } from '../../pages/FabricMills'

export const Route = createFileRoute('/_authenticated/fabric-mills')({
    component: FabricMillsPage,
})



