import { createFileRoute } from '@tanstack/react-router'
import { RawMaterialPage } from '../../pages/RawMaterial'

export const Route = createFileRoute('/_authenticated/raw-material')({
    component: RawMaterialPage,
})

