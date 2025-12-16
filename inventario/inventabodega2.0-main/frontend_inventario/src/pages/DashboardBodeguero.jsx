// DashboardBodeguero.jsx — PANEL BODEGUERO MEJORADO

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  TrendingUp,
  AlertCircle,
  BarChart3,
  RefreshCw,
  ArrowRightLeft,
  Eye,
} from "lucide-react";
import api from "../api/api";

export default function DashboardBodeguero() {
  const [stats, setStats] = useState({
    totalProductos: 0,
    alertasBajas: 0,
    movimientosHoy: 0,
    bodegasActivas: 0,
  });
  const [cargando, setCargando] = useState(true);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        // Cargar información del usuario
        const userInfo = JSON.parse(localStorage.getItem("user") || "{}");
        setUsuario(userInfo);

        // Cargar estadísticas rápidas
        const [productosRes, alertasRes] = await Promise.all([
          api.get("productos/"),
          api.get("alertas_recientes/"),
        ]);

        setStats({
          totalProductos: productosRes.data?.length || 0,
          alertasBajas:
            alertasRes.data?.filter((a) => a.tipo === "BAJO").length || 0,
          movimientosHoy: 12, // Esto lo puedes calcular desde el backend
          bodegasActivas: 3,
        });
      } catch (error) {
        console.error("Error cargando estadísticas:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  const tarjetas = [
    {
      titulo: "Ajustar Stock",
      descripcion: "Modificar existencias de productos en bodegas",
      ruta: "/ajustar-stock",
      icono: TrendingUp,
      color: "cyan",
      gradiente: "from-cyan-500 to-blue-500",
    },
    {
      titulo: "Inventario Global",
      descripcion: "Consultar existencias de toda la red",
      ruta: "/inventario",
      icono: Package,
      color: "purple",
      gradiente: "from-purple-500 to-pink-500",
    },
    {
      titulo: "Movimientos",
      descripcion: "Revisar historial de operaciones",
      ruta: "/movimientos",
      icono: ArrowRightLeft,
      color: "blue",
      gradiente: "from-blue-500 to-indigo-500",
    },
    {
      titulo: "Alertas de Stock",
      descripcion: "Productos con stock crítico o bajo",
      ruta: "/alertas",
      icono: AlertCircle,
      color: "red",
      gradiente: "from-red-500 to-orange-500",
    },
    {
      titulo: "Reportes",
      descripcion: "Generar informes y estadísticas",
      ruta: "/reportes",
      icono: BarChart3,
      color: "green",
      gradiente: "from-green-500 to-emerald-500",
    },
    {
      titulo: "Mi Inventario",
      descripcion: "Ver productos de mi bodega asignada",
      ruta: "/mi-inventario",
      icono: Eye,
      color: "yellow",
      gradiente: "from-yellow-500 to-orange-500",
    },
  ];

  const estadisticas = [
    {
      titulo: "Total Productos",
      valor: stats.totalProductos,
      icono: Package,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/30",
    },
    {
      titulo: "Alertas Activas",
      valor: stats.alertasBajas,
      icono: AlertCircle,
      color: "text-red-400",
      bg: "bg-red-500/10",
      border: "border-red-500/30",
    },
    {
      titulo: "Movimientos Hoy",
      valor: stats.movimientosHoy,
      icono: TrendingUp,
      color: "text-green-400",
      bg: "bg-green-500/10",
      border: "border-green-500/30",
    },
    {
      titulo: "Bodegas Activas",
      valor: stats.bodegasActivas,
      icono: BarChart3,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-500/30",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900/10 to-slate-950 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header con saludo */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="font-orbitron text-5xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 tracking-wider mb-2">
                PANEL BODEGUERO
              </h1>
              <p className="text-gray-400 text-lg">
                {usuario?.username
                  ? `Bienvenido, ${usuario.username}`
                  : "Sistema de Gestión de Inventario"}
              </p>
            </div>
            {cargando && (
              <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin" />
            )}
          </div>
        </div>

        {/* Estadísticas rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {estadisticas.map((stat, index) => {
            const Icono = stat.icono;
            return (
              <div
                key={index}
                className={`${stat.bg} backdrop-blur-xl border ${stat.border} rounded-2xl p-6 transition-all hover:scale-105 hover:shadow-lg`}
              >
                <div className="flex items-center justify-between mb-3">
                  <Icono className={`w-8 h-8 ${stat.color}`} />
                  {cargando ? (
                    <div className="w-12 h-8 bg-slate-700 animate-pulse rounded" />
                  ) : (
                    <span
                      className={`font-orbitron text-3xl font-bold ${stat.color}`}
                    >
                      {stat.valor}
                    </span>
                  )}
                </div>
                <p className="text-gray-400 text-sm">{stat.titulo}</p>
              </div>
            );
          })}
        </div>

        {/* Tarjetas de acceso rápido */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tarjetas.map((tarjeta, index) => {
            const Icono = tarjeta.icono;
            return (
              <Link
                key={index}
                to={tarjeta.ruta}
                className="group relative bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-2xl p-8 overflow-hidden transition-all hover:scale-105 hover:shadow-2xl"
              >
                {/* Efecto de brillo en hover */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${tarjeta.gradiente} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                />

                {/* Contenido */}
                <div className="relative z-10">
                  <div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${tarjeta.gradiente} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}
                  >
                    <Icono className="w-8 h-8 text-white" />
                  </div>

                  <h2
                    className={`text-2xl font-orbitron font-bold mb-3 bg-gradient-to-r ${tarjeta.gradiente} bg-clip-text text-transparent`}
                  >
                    {tarjeta.titulo}
                  </h2>

                  <p className="text-gray-400 text-sm leading-relaxed">
                    {tarjeta.descripcion}
                  </p>

                  {/* Flecha animada */}
                  <div className="mt-6 flex items-center text-cyan-400 opacity-0 group-hover:opacity-100 transition-all transform translate-x-0 group-hover:translate-x-2">
                    <span className="text-sm font-semibold mr-2">Acceder</span>
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </div>
                </div>

                {/* Borde animado */}
                <div
                  className={`absolute inset-0 rounded-2xl border-2 border-transparent bg-gradient-to-r ${tarjeta.gradiente} opacity-0 group-hover:opacity-20 transition-opacity`}
                />
              </Link>
            );
          })}
        </div>

        {/* Ayuda rápida */}
        <div className="mt-10 bg-gradient-to-r from-slate-900/80 to-purple-900/20 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h3 className="text-purple-400 font-orbitron text-lg mb-2">
                💡 Consejo Rápido
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Revisa las{" "}
                <span className="text-red-400 font-semibold">
                  alertas de stock
                </span>{" "}
                diariamente para evitar desabastecimientos. Usa{" "}
                <span className="text-cyan-400 font-semibold">
                  ajuste rápido
                </span>{" "}
                para cambios menores en el inventario.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
