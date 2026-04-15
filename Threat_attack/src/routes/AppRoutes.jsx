import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import LiveMonitoring from "../pages/LiveMonitoring";
import BlockedIPs from "../pages/BlockedIPs";
import InvalidCreds from "../pages/InvalidCreds";
import Prevention from "../pages/Prevention";
import AdminLogin from "../pages/AdminLogin";
import AdminDashboard from "../pages/AdminDashboard";
import MainLayout from "../components/layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<AdminLogin />} />

        {/* Protected (user) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MainLayout><Dashboard /></MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/live"
          element={
            <ProtectedRoute>
              <MainLayout><LiveMonitoring /></MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/blocked"
          element={
            <ProtectedRoute>
              <MainLayout><BlockedIPs /></MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/invalid"
          element={
            <ProtectedRoute>
              <MainLayout><InvalidCreds /></MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/prevention"
          element={
            <ProtectedRoute>
              <MainLayout><Prevention /></MainLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Admin */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <MainLayout><AdminDashboard /></MainLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;