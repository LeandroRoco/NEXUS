// src/pages/DashboardPage.jsx — DASHBOARD ADMIN PRO FINAL + BODEGAS
import React, { useEffect, useState } from "react";
import api from "../api/api";
import { Bar, Line, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { useAuth } from "../context/AuthContext";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend
);

export default function DashboardPage() {
  const { user } = useAuth();

  const [inventarioGlobal, setInventarioGlobal] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [bodegas, setBodegas] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      try {
        const res = await api.get("dashboard_stats/");
        setInventarioGlobal(res.data.inventario || []);
        setMovimientos(res.data.movimientos || []);
        setAlertas(res.data.alertas || []);

        // ✔ Cargar bodegas reales
        const resBodegas = await api.get("bodegas/");
        setBodegas(resBodegas.data);
      } catch (e) {
        console.error("Error cargando dashboard admin:", e);
      } finally {
        setLoading(false);
      }
    };
    

    cargar();
  }, []);

  if (!user || user.rol !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center text-3xl text-red-400 font-orbitron">
        ⚠ ACCESO SOLO PARA ADMINISTRADORES
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-cyan-300 text-5xl font-orbitron animate-pulse">
        CARGANDO NÚCLEO ADMIN...
      </div>
    );
  }

  const stockTotal = inventarioGlobal.reduce(
    (sum, item) => sum + (item.stock_total || 0),
    0
  );

  const productosCriticos = inventarioGlobal.filter(
    (item) => item.stock_total <= (item.producto.umbral_min || 5)
  );

  const cantidadAlertas = alertas.length;
  const totalBodegas = bodegas.length;

  // ============================
  //  GRAFICOS
  // ============================

  const topProductos = [...inventarioGlobal]
    .sort((a, b) => b.stock_total - a.stock_total)
    .slice(0, 5);

  const chartStockTop = {
    labels: topProductos.map((i) => i.producto.nombre),
    datasets: [
      {
        label: "Stock total",
        data: topProductos.map((i) => i.stock_total),
        backgroundColor: "rgba(34,211,238,0.6)",
        borderColor: "rgba(34,211,238,1)",
        borderWidth: 2,
      },
    ],
  };

  const movPorDia = {};
  movimientos.forEach((m) => {
    const fecha = new Date(m.fecha).toLocaleDateString("es-CL");
    if (!movPorDia[fecha]) movPorDia[fecha] = 0;
    movPorDia[fecha] += m.cantidad;
  });

  const chartMovPorDia = {
    labels: Object.keys(movPorDia),
    datasets: [
      {
        label: "Unidades movidas",
        data: Object.values(movPorDia),
        borderColor: "#a855f7",
        backgroundColor: "rgba(168,85,247,0.35)",
        tension: 0.3,
      },
    ],
  };

  const tipoCount = { INGRESO: 0, SALIDA: 0, TRANSFERENCIA: 0, AJUSTE: 0 };
  movimientos.forEach((m) => {
    tipoCount[m.tipo] += 1;
  });

  const chartTipos = {
    labels: Object.keys(tipoCount),
    datasets: [
      {
        data: Object.values(tipoCount),
        backgroundColor: [
          "rgba(34,197,94,0.7)",
          "rgba(248,113,113,0.8)",
          "rgba(59,130,246,0.8)",
          "rgba(244,114,182,0.8)",
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black p-10 md:p-14">
      
      <h1 className="font-orbitron text-5xl md:text-6xl text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 tracking-[0.3em] mb-10">
        DASHBOARD ADMIN
      </h1>

      {/* TARJETAS SUPERIORES */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl mx-auto mb-12">
        
        <Card title="Stock total" value={stockTotal} color="cyan" />
        <Card title="Productos críticos" value={productosCriticos.length} color="amber" />
        <Card title="Alertas activas" value={cantidadAlertas} color="pink" />
        <Card title="Bodegas registradas" value={totalBodegas} color="emerald" />

      </div>

      

      {/* GRAFICOS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-6xl mx-auto">
        
        <Graph title="TOP PRODUCTOS POR STOCK" data={chartStockTop} type="bar" color="cyan" />
        <Graph title="MOVIMIENTOS POR DÍA" data={chartMovPorDia} type="line" color="purple" />
        
        <Graph title="TIPOS DE MOVIMIENTOS" data={chartTipos} type="pie" color="emerald" full />

      </div>

    </div>
  );
}


function Card({ title, value, color }) {
  const borderColors = {
    cyan: "border-cyan-400",
    amber: "border-amber-400",
    pink: "border-pink-400",
    emerald: "border-emerald-400",
  };

  return (
    <div className={`glass-dark border ${borderColors[color]} rounded-3xl p-8 text-center`}>
      <p className="text-sm tracking-[0.25em] uppercase opacity-80">{title}</p>
      <p className="mt-4 text-5xl font-orbitron">{value}</p>
    </div>
  );
}

function Graph({ title, data, type, color, full }) {
  const borderColors = {
    cyan: "border-cyan-500/60",
    purple: "border-purple-500/60",
    emerald: "border-emerald-500/60",
  };

  return (
    <div className={`glass-dark border ${borderColors[color]} rounded-3xl p-6 ${full ? "lg:col-span-2" : ""}`}>
      <h2 className="text-center font-orbitron mb-4 text-xl opacity-80">{title}</h2>
      {type === "bar" && <Bar data={data} />}
      {type === "line" && <Line data={data} />}
      {type === "pie" && <Pie data={data} />}
    </div>
  );
}
