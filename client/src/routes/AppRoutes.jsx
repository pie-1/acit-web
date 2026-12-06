import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Home } from '@/pages/Home';
import { Events } from '@/pages/Events';
import { Team } from '@/pages/Team';
import { Projects } from '@/pages/Projects';
import { Meeting } from '@/pages/Meeting';
import { FunZone } from '@/pages/FunZone';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Admin } from '@/pages/Admin';
import { Finance } from '@/pages/Finance';
import { useAuth } from '@/context/AuthContext';
import { Gallery } from '@/pages/Gallery';

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'events', element: <Events /> },
      { path: 'team', element: <Team /> },
      { path: 'projects', element: <Projects /> },
      { path: 'meeting', element: <Meeting /> },
      { path: 'gallery', element: <Gallery /> },
      { path: 'funzone', element: <FunZone /> },
      { path: 'admin', element: <AdminRoute><Admin /></AdminRoute> },
      { path: 'admin/finance', element: <AdminRoute><Finance /></AdminRoute> },
    ],
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}