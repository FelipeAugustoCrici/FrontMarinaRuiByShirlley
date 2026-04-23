import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminLayout from '../admin/layout/AdminLayout';
import AdminDashboard from '../admin/pages/Dashboard';
import AdminCategories from '../admin/pages/Categories';
import AdminProducts from '../admin/pages/Products';
import ProductForm from '../admin/pages/Products/ProductForm';
import AdminCustomers from '../admin/pages/Customers';
import AdminCollections from '../admin/pages/Collections';
import AdminOrders from '../admin/pages/Orders';
import AdminBanners from '../admin/pages/Banners';
import AdminNewsletter from '../admin/pages/Newsletter';
import Home from '../pages/Home';
import Products from '../pages/Products';
import Collections from '../pages/Collections';
import About from '../pages/About';
import Contact from '../pages/Contact';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import VerifyEmail from '../pages/VerifyEmail';
import Checkout from '../pages/Checkout';
import Profile from '../pages/Profile';

export const router = createBrowserRouter([
  // Públicas sem layout
  { path: '/login', element: <Login /> },
  { path: '/cadastro', element: <Register /> },
  { path: '/esqueci-senha', element: <ForgotPassword /> },
  { path: '/redefinir-senha', element: <ResetPassword /> },
  { path: '/verificar-email', element: <VerifyEmail /> },

  // Painel admin (requer auth + admin)
  {
    element: <ProtectedRoute requireAdmin redirectTo="/login" />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboard /> },
          { path: 'categorias', element: <AdminCategories /> },
          { path: 'produtos', element: <AdminProducts /> },
          { path: 'produtos/novo', element: <ProductForm /> },
          { path: 'produtos/:id', element: <ProductForm /> },
          { path: 'clientes', element: <AdminCustomers /> },
          { path: 'colecoes', element: <AdminCollections /> },
          { path: 'pedidos', element: <AdminOrders /> },
          { path: 'banners', element: <AdminBanners /> },
          { path: 'newsletter', element: <AdminNewsletter /> },
        ],
      },
    ],
  },

  // Loja (layout público)
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'produtos', element: <Products /> },
      { path: 'colecoes', element: <Collections /> },
      { path: 'sobre', element: <About /> },
      { path: 'contato', element: <Contact /> },
      { path: 'checkout', element: <Checkout /> },
    ],
  },

  // Rotas protegidas (requer auth)
  {
    element: <ProtectedRoute redirectTo="/login" />,
    children: [
      {
        path: '/',
        element: <Layout />,
        children: [
          { path: 'perfil', element: <Profile /> },
        ],
      },
    ],
  },
]);
