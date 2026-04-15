import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import AdminLogin from "../pages/AdminLogin";
import Products from "../pages/Products";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import AdminDashboard from "../pages/AdminDashboard";
import BlockedIPs from "../pages/BlockedIPs";
import AddProduct from "../pages/AddProduct";
import AdminLayout from "../layouts/AdminLayout";
import Transactions from "../pages/Transactions";
import Checkouts from "../pages/Checkouts";
import UserDashboard from "../pages/UserDashboard";
import IPBlocked from "../pages/IPBlocked";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/dashboard" element={<UserDashboard />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/register" element={<Register />} />
      <Route path="/products" element={<Products />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/ip-blocked" element={<IPBlocked />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="add-product" element={<AddProduct />} />
        <Route path="blocked" element={<BlockedIPs />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="checkouts" element={<Checkouts />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;