// ==============================================
// DashboardJefe.jsx — PANEL PROFESIONAL JEFE DE BODEGA
// Construido al estilo NEXUS Galaxy UI ✨
// ==============================================

import React, { useEffect, useState } from "react";
import api from "../api/api";

// Chart.js
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";

import { Bar, Doughnut } from "react-chartjs-2";
import { useAuth } from "../context/AuthContext";

// Registrar componentes del gráfico
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

export default function DashboardJefe() {
  const { user } = useAuth();

  const [inventarioGlobal, setInventarioGlobal] = useState([]);
  const [transferencias, setTransferencias] = useState([]);
  const [loading, setLoading] = useState(true);

  // ======================================================
  // Cargar datos del backend
  // ======================================================
  useEffect(() => {
    const cargar = async () => {
      try {
        const [invRes, trRes] = await Promise.all([
          api.get("inventario_global/"),
          api.get("historial_transferencias/"),
        ]);

        setInventarioGlobal(invRes.data || []);
        setTransferencias(trRes.data || []);
      } catch (err) {
        console.error("❌ Error cargando dashboard jefe:", err);
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  // ======================================================
  // ACCESO SOLO JEFE
  // ======================================================
  if (!user || user.rol !== "JEFE") {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-400 text-4xl font-orbitron">
        ⚠ ACCESO RESTRINGIDO – SOLO JEFES DE BODEGA
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-cyan-300 text-4xl font-orbitron animate-pulse">
        CARGANDO DATOS...
      </div>
    );
  }

  // ======================================================
  // MÉTRICAS GENERALES
  // ======================================================
  const stockTotal = inventarioGlobal.reduce(
    (acc, item) => acc + (item.stock_total || 0),
    0
  );

  const productosCriticos = inventarioGlobal.filter(
    (item) => item.stock_total <= item.producto.umbral_min
  );

  const hoy = new Date();
  const transferenciasHoy = transferencias.filter((t) => {
    const f = new Date(t.fecha);
    return (
      f.getDate() === hoy.getDate() &&
      f.getMonth() === hoy.getMonth() &&
      f.getFullYear() === hoy.getFullYear()
    );
  });

  const totalBodegas = new Set(
    inventarioGlobal.flatMap((p) =>
      p.stock_por_bodega.map((b) => b.bodega_id)
    )
  ).size;

  // ======================================================
  // GRAFICO: Productos más movidos
  // ======================================================
  const mapMov = {};
  transferencias.forEach((t) => {
    mapMov[t.producto] = (mapMov[t.producto] || 0) + t.cantidad;
  });

  const labelsMov = Object.keys(mapMov);
  const dataMov = Object.values(mapMov);

  const chartTransferencias = {
    labels: labelsMov,
    datasets: [
      {
        label: "Unidades Movidas",
        data: dataMov,
        backgroundColor: "rgba(0,255,170,0.6)",
        borderColor: "rgb(0,255,200)",
        borderWidth: 2,
      },
    ],
  };

  // ======================================================
  // GRAFICO DOUGHNUT: Ocupación por bodegas
  // ======================================================
  const bodegasLabels = [];
  const bodegasStock = [];

  inventarioGlobal.forEach((p) => {
    p.stock_por_bodega.forEach((b) => {
      const idx = bodegasLabels.indexOf(b.bodega_nombre);
      if (idx === -1) {
        bodegasLabels.push(b.bodega_nombre);
        bodegasStock.push(b.cantidad);
      } else {
        bodegasStock[idx] += b.cantidad;
      }
    });
  });

  const doughnutData = {
    labels: bodegasLabels,
    datasets: [
      {
        label: "Stock por Bodega",
        data: bodegasStock,
        backgroundColor: [
          "rgba(0,200,255,0.7)",
          "rgba(255,0,120,0.7)",
          "rgba(0,255,150,0.7)",
          "rgba(255,180,0,0.7)",
        ],
        borderColor: "black",
        borderWidth: 2,
      },
    ],
  };

  // ======================================================
  // FORMATO FECHA
  // ======================================================
  const formatFecha = (f) => {
    const d = new Date(f);
    return d.toLocaleString("es-CL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ======================================================
  // RENDER
  // ======================================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-emerald-900 p-10">
      <h1 className="text-center font-orbitron text-5xl text-cyan-300 mb-14">
        PANEL JEFE DE BODEGAS
      </h1>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        <MetricCard titulo="STOCK TOTAL" valor={stockTotal} color="cyan" />
        <MetricCard
          titulo="PRODUCTOS CRÍTICOS"
          valor={productosCriticos.length}
          color="red"
        />
        <MetricCard
          titulo="MOVIMIENTOS HOY"
          valor={transferenciasHoy.length}
          color="emerald"
        />
        <MetricCard
          titulo="TOTAL BODEGAS"
          valor={totalBodegas}
          color="purple"
        />
      </div>

      {/* Gráfico de barras */}
      <div className="max-w-5xl mx-auto p-8 glass-dark border border-cyan-400/50 rounded-3xl mb-12">
        <h2 className="text-center text-cyan-300 font-orbitron text-2xl mb-6">
          PRODUCTOS MÁS TRANSFERIDOS
        </h2>

        {labelsMov.length > 0 ? (
          <Bar data={chartTransferencias} />
        ) : (
          <p className="text-center text-gray-400">Sin movimientos registrados.</p>
        )}
      </div>

      {/* Doughnut */}
      <div className="max-w-4xl mx-auto p-8 glass-dark border border-emerald-400/50 rounded-3xl mb-12">
        <h2 className="text-center text-emerald-300 font-orbitron text-2xl mb-6">
          DISTRIBUCIÓN DE STOCK POR BODEGA
        </h2>

        <Doughnut data={doughnutData} />
      </div>

      {/* Últimas transferencias */}
      <div className="max-w-5xl mx-auto p-8 glass-dark border border-cyan-600/50 rounded-3xl">
        <h2 className="text-center text-cyan-300 font-orbitron text-2xl mb-6">
          ÚLTIMAS TRANSFERENCIAS
        </h2>

        {transferencias.length > 0 ? (
          <ul className="space-y-4">
            {transferencias.slice(0, 8).map((t) => (
              <li
                key={t.id}
                className="flex justify-between px-6 py-4 bg-slate-800/40 rounded-xl border border-cyan-700/40"
              >
                <span className="text-cyan-200 font-bold">{t.producto}</span>
                <span className="text-cyan-300">{t.cantidad} unid.</span>
                <span className="text-gray-400">{formatFecha(t.fecha)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-gray-400">
            No hay transferencias registradas.
          </p>
        )}
      </div>
    </div>
  );
}

// ========================================================
// COMPONENTE DE TARJETA KPI
// ========================================================
function MetricCard({ titulo, valor, color }) {
  const colors = {
    cyan: "text-cyan-300 border-cyan-400/70",
    red: "text-red-300 border-red-400/70",
    emerald: "text-emerald-300 border-emerald-400/70",
    purple: "text-purple-300 border-purple-400/70",
  };

  return (
    <div className={`glass-dark border ${colors[color]} rounded-3xl p-7 text-center`}>
      <p className="text-xs text-gray-300 tracking-[0.35em] uppercase">
        {titulo}
      </p>
      <p className="mt-4 text-5xl font-orbitron">{valor}</p>
    </div>
  );
}
