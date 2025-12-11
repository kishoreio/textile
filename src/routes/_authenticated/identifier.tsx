import { createFileRoute } from '@tanstack/react-router'
import { IdentifierPage } from '../../pages/Identifier'

export const Route = createFileRoute('/_authenticated/identifier')({
    component: IdentifierPage,
})

