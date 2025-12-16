// Sidebar.jsx — versión FINAL sin errores
import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();
  const rol = localStorage.getItem("rol");

  const linkClass = (path) =>
    `block px-4 py-3 rounded-xl mb-4 text-sm font-bold tracking-wide ${
      location.pathname === path
        ? "bg-cyan-500 text-black"
        : "bg-gray-900/70 text-gray-300 hover:bg-gray-800"
    }`;

  const menu = {
    ADMIN: [
      { label: "Dashboard Admin", path: "/dashboard-admin" },
      { label: "Productos", path: "/productos" },
      { label: "Bodegas", path: "/bodegas" },
      { label: "Inventario", path: "/inventario" },
      { label: "Movimientos", path: "/movimientos" },
      { label: "Reportes", path: "/reportes" },
    ],

    JEFE: [
      { label: "Dashboard Jefe", path: "/dashboard-jefe" },
      { label: "Inventario", path: "/inventario" },
      { label: "Movimientos", path: "/movimientos" },
      { label: "Reportes", path: "/reportes" },
    ],

    BODEGUERO: [
      { label: "Panel Bodeguero", path: "/dashboard-bodeguero" },
      { label: "Ajustar Stock", path: "/ajustar-stock" },
      { label: "Inventario Global", path: "/inventario" },
      { label: "Movimientos", path: "/movimientos" },
      { label: "Alertas", path: "/alertas" },
    ],
  };

  const items = menu[rol] || [];

  return (
    <div className="w-64 min-h-screen bg-black/70 p-4 border-r border-gray-800">
      {items.map((item) => (
        <Link key={item.path} to={item.path} className={linkClass(item.path)}>
          {item.label}
        </Link>
      ))}
    </div>
  );
}
