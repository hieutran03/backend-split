import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';

import { ConfirmHost } from '@/shared/ui/ConfirmHost';
import { Toaster } from '@/shared/ui/Toaster';
import { router } from './router';
import { queryClient } from './wiring';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
      <ConfirmHost />
    </QueryClientProvider>
  );
}
