import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '../../backend/src/main.mts';


export const trpc = createTRPCReact<AppRouter>();
