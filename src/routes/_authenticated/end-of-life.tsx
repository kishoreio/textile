import { createFileRoute } from '@tanstack/react-router'
import { EndOfLifePage } from '../../pages/EndOfLife'

export const Route = createFileRoute('/_authenticated/end-of-life')({
    component: EndOfLifePage,
})



