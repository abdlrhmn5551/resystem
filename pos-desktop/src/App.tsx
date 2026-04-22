import { createBrowserRouter, RouterProvider, Navigate } from 'react-router';
import { MainPOS } from './pages/POS/main-pos';
import { POSLogin } from './pages/POS/pos-login';
import { StartShift } from './pages/POS/start-shift';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    Component: POSLogin,
  },
  {
    path: '/start-shift',
    Component: StartShift,
  },
  {
    path: '/pos',
    Component: MainPOS,
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
]);

function App() {
  return (
    <RouterProvider router={router} />
  );
}

export default App;


