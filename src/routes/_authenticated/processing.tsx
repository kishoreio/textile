import { createFileRoute } from '@tanstack/react-router'
import { ProcessingPage } from '../../pages/Processing'

export const Route = createFileRoute('/_authenticated/processing')({
    component: ProcessingPage,
})

