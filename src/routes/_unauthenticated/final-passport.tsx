import { createFileRoute } from '@tanstack/react-router';
import { FinalPassport } from '../../pages/FinalPassport';

export const Route = createFileRoute('/_unauthenticated/final-passport')({
    component: FinalPassport,
});
