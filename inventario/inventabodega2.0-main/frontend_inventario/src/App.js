// src/App.js — VERSIÓN FINAL PRO 2025

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import RouteGuard from "./components/RouteGuard";
import { useAuth } from "./context/AuthContext";

import LoginPage from "./pages/LoginPage";
import Layout from "./components/common/Layout";

// DASHBOARDS POR ROL
import DashboardPage from "./pages/DashboardPage";
import DashboardJefe from "./pages/DashboardJefe";
import DashboardBodeguero from "./pages/DashboardBodeguero";

// PÁGINAS COMUNES
import ProductosPage from "./pages/ProductosPage";
import BodegasPage from "./pages/BodegasPage";
import InventarioPage from "./pages/InventarioPage";
import InventarioBodegaPage from "./pages/InventarioBodegaPage";   // ⭐ NUEVA IMPORTACIÓN
import MovimientosPage from "./pages/MovimientosPage";
import AlertasPage from "./pages/AlertasPage";
import ReportesPage from "./pages/ReportesPage";
import AjustarStockPage from "./pages/AjustarStockPage";
import ActualizarStockPage from "./pages/ActualizarStockPage";
import NuevoProductoConStock from "./pages/NuevoProductoConStock";

// RECUPERAR / CAMBIAR PASSWORD
import RecuperarContrasenaPage from "./pages/RecuperarContrasenaPage";
import CambiarPasswordPage from "./pages/CambiarPasswordPage";

function AppRoutes() {
  const { user } = useAuth();

  // ============================================================
  // 0) USUARIO SIN SESIÓN → LOGIN / RECUPERAR / CAMBIAR PASS
  // ============================================================
  if (!user) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/recuperar-contrasena" element={<RecuperarContrasenaPage />} />
          <Route path="/cambiar-password" element={<CambiarPasswordPage />} />
          <Route path="*" element={<LoginPage />} />
        </Routes>
      </BrowserRouter>
    );
  }

  // ============================================================
  // 1) USUARIO CON CONTRASEÑA TEMPORAL → BLOQUEAR TODO
  // ============================================================
  if (user.password_temporal) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/cambiar-password" element={<CambiarPasswordPage />} />
          <Route path="*" element={<Navigate to="/cambiar-password" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  // ============================================================
  // 2) REDIRECCIÓN SEGÚN ROL
  // ============================================================
  const redirectByRole = () => {
    switch (user.rol) {
      case "ADMIN": return "/dashboard-admin";
      case "JEFE": return "/dashboard-jefe";
      case "BODEGUERO": return "/dashboard-bodeguero";
      default: return "/login";
    }
  };

  // ============================================================
  // 3) RUTAS NORMALES PARA USUARIOS LOGEADOS
  // ============================================================
  return (
    <BrowserRouter>
      <Layout>
        <Routes>

          {/* REDIRECCIÓN INICIAL */}
          <Route path="/" element={<Navigate to={redirectByRole()} replace />} />

          {/* DASHBOARD POR ROL */}
          <Route path="/dashboard-admin" element={
            <RouteGuard roles={["ADMIN"]}><DashboardPage /></RouteGuard>
          } />

          <Route path="/dashboard-jefe" element={
            <RouteGuard roles={["JEFE"]}><DashboardJefe /></RouteGuard>
          } />

          <Route path="/dashboard-bodeguero" element={
            <RouteGuard roles={["BODEGUERO"]}><DashboardBodeguero /></RouteGuard>
          } />

          {/* PÁGINAS SIN RESTRICCIÓN POR ROL */}
          <Route path="/productos" element={
            <RouteGuard><ProductosPage /></RouteGuard>
          } />

          <Route path="/bodegas" element={
            <RouteGuard><BodegasPage /></RouteGuard>
          } />

          <Route path="/inventario" element={
            <RouteGuard><InventarioPage /></RouteGuard>
          } />

          {/* ⭐ INVENTARIO POR BODEGA (NUEVA RUTA) */}
          <Route path="/inventario-bodega/:id" element={
            <RouteGuard roles={["ADMIN", "JEFE", "BODEGUERO"]}>
              <InventarioBodegaPage />
            </RouteGuard>
          } />

          <Route path="/movimientos" element={
            <RouteGuard><MovimientosPage /></RouteGuard>
          } />

          <Route path="/alertas" element={
            <RouteGuard><AlertasPage /></RouteGuard>
          } />

          <Route path="/reportes" element={
            <RouteGuard><ReportesPage /></RouteGuard>
          } />

          <Route path="/ajustar-stock" element={
            <RouteGuard roles={["ADMIN", "JEFE", "BODEGUERO"]}>
              <AjustarStockPage />
            </RouteGuard>
          } />

          <Route path="/actualizar-stock" element={
            <RouteGuard roles={["ADMIN", "JEFE"]}>
              <ActualizarStockPage />
            </RouteGuard>
          } />

          <Route path="/nuevo-producto-stock" element={
            <RouteGuard><NuevoProductoConStock /></RouteGuard>
          } />

          {/* 404 */}
          <Route path="*" element={
            <div className="p-20 text-center text-5xl text-gray-400">
              404 — Página no encontrada
            </div>
          } />

        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default function App() {
  return <AppRoutes />;
}
