import { Routes, Route } from 'react-router-dom'

import CustomerLayout from './layouts/CustomerLayout/CustomerLayout'
import AdminLayout from './layouts/AdminLayout/AdminLayout'

// Customer Pages
import Home from './pages/customer/Home/Home'
import Products from './pages/customer/Products/Products'
import ProductDetails from './pages/customer/ProductDetails/ProductDetails'
import Categories from './pages/customer/Categories/Categories'
import Cart from './pages/customer/Cart/Cart'
import Checkout from './pages/customer/Checkout/Checkout'
import MyAccount from './pages/customer/MyAccount/MyAccount'

// Authentication Pages
import Login from './pages/auth/Login/Login'
import Register from './pages/auth/Register/Register'
import ForgotPassword from './pages/auth/ForgotPassword/ForgotPassword'

// Admin Pages
import Dashboard from './pages/admin/Dashboard/Dashboard'
import AdminProducts from './pages/admin/Products/AdminProducts'
import AdminCategories from './pages/admin/Categories/AdminCategories'
import AdminOrders from './pages/admin/Orders/AdminOrders'
import AdminCustomers from './pages/admin/Customers/AdminCustomers'

function App() {
  return (
    <Routes>
      {/* Customer Routes */}
      <Route path="/" element={<CustomerLayout />}>
        <Route index element={<Home />} />

        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetails />} />

        <Route path="categories" element={<Categories />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="account" element={<MyAccount />} />

        <Route path="*" element={<h1>Page Not Found</h1>} />
      </Route>

      {/* Authentication Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />

        <Route path="products" element={<AdminProducts />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="customers" element={<AdminCustomers />} />
      </Route>
    </Routes>
  )
}

export default App