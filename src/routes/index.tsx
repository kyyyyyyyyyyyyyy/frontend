import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import ProtectedRoute from '../components/layouts/ProtectedRoute'
import PublicOnlyRoute from '../components/layouts/PublicOnlyRoute'

const Login = lazy(() => import('../pages/Login'))
const Register = lazy(() => import('../pages/Register'))
const Dashboard = lazy(() => import('../pages/Dashboard'))
const ProductLayout = lazy(() => import('../pages/products/ProductsLayout'))
const ProductList = lazy(() => import('../pages/products/ProductList'))
const ProductDetail = lazy(() => import('../pages/products/ProductDetail'))
const PublicProductPage = lazy(() => import('../pages/products/PublicProductPage'))

export default [
  {
    path: '/',
    element: <PublicOnlyRoute />,
    children: [
      { index: true, element: <Login /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> }
    ]
  },
  {
    path: '/app',
    element: <ProtectedRoute />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      {
        path: 'products',
        element: <ProductLayout />,
        children: [
          { index: true, element: <ProductList /> },
          { path: ':id', element: <ProductDetail /> },
          { path: ':id/edit', element: <ProductDetail /> }
        ]
      }
    ]
  },
  {
    path: 'products/:slug',
    element: <PublicProductPage />
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />
  }
]
