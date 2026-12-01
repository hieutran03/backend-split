import { createBrowserRouter } from 'react-router';

import { RequireSession } from '@/features/auth';
import { ChatPage } from '@/pages/ChatPage';
import { LoginPage } from '@/pages/LoginPage';
import { PlaygroundPage } from '@/pages/PlaygroundPage';
import { SessionPage } from '@/pages/SessionPage';
import { Layout } from './Layout';

/** Every screen of the dev UI. Everything but /login needs a session. */
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireSession />,
    children: [
      {
        element: <Layout />,
        children: [
          { path: '/', element: <ChatPage /> },
          { path: '/c/:conversationId', element: <ChatPage /> },
          { path: '/playground', element: <PlaygroundPage /> },
          { path: '/session', element: <SessionPage /> },
        ],
      },
    ],
  },
]);
