// src/pages/ReportesPage.jsx — REPORTES PRO FUTURISTA FINAL
import React, { useEffect, useState } from "react";
import api from "../api/api";
import { Bar, Pie, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  BarElement,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  BarElement
);

export default function ReportesPage() {
  const [reportes, setReportes] = useState({ movimientos: [], ajustes_stock: [] });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const movs = await api.get("reportes/");
      setReportes(movs.data);
    } catch (e) {
      console.error("Error cargando reportes:", e);
    }
  };

  // ===========================================
  // DESCARGAR EXCEL PRO
  // ===========================================
  const descargarExcel = async () => {
    try {
      const token = localStorage.getItem("access");

      const res = await fetch(
        "http://127.0.0.1:8000/api/exportar_reportes_excel/",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        alert("No se pudo descargar el archivo. Revisa permisos o sesión.");
        return;
      }

      // Convertir a archivo descargable
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "reportes_nexus.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (error) {
      console.error("Error descargando Excel:", error);
      alert("Error al descargar Excel.");
    }
  };

  // ===========================================
  // DATOS
  // ===========================================

  const movimientos = reportes.movimientos || [];
  const ajustes = reportes.ajustes_stock || [];

  const entradas = movimientos.filter((m) => m.tipo === "INGRESO");
  const salidas = movimientos.filter((m) => m.tipo === "SALIDA");
  const transferencias = movimientos.filter((m) => m.tipo === "TRANSFERENCIA");

  const extraerCambio = (desc) => {
    const match = desc?.match(/\(([+-]?\d+)\)/);
    return match ? parseInt(match[1]) : 0;
  };

  const rankingProductos = {};
  movimientos.forEach((m) => {
    const key = m.producto_nombre || `ID ${m.producto}`;
    rankingProductos[key] = (rankingProductos[key] || 0) + m.cantidad;
  });

  const rankingLabels = Object.keys(rankingProductos);
  const rankingData = Object.values(rankingProductos);

  // ===========================================
  // RENDER
  // ===========================================

  return (
    <div className="min-h-screen p-16 bg-gradient-to-br from-black via-purple-900/20 to-gray-900">

      <div className="flex flex-col items-center mb-12">
        <h1 className="text-6xl font-orbitron text-center bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500 mb-6">
          REPORTES NEXUS PRO
        </h1>

        {/* BOTÓN EXPORTAR EXCEL */}
        <button
          onClick={descargarExcel}
          className="mt-4 px-10 py-4 bg-gradient-to-r from-cyan-400 to-purple-500 
                     text-black font-orbitron text-2xl rounded-2xl shadow-xl
                     hover:scale-110 transition transform hover:shadow-cyan-500/40"
        >
          📥 Exportar Reportes Excel PRO
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

        {/* ENTRADAS VS SALIDAS */}
        <div className="glass-dark p-8 border border-cyan-400 rounded-3xl shadow-xl">
          <h2 className="text-center text-cyan-300 mb-6 text-2xl font-orbitron">
            ENTRADAS VS SALIDAS
          </h2>
          <Bar
            data={{
              labels: ["Entradas", "Salidas"],
              datasets: [
                {
                  label: "Movimientos",
                  data: [entradas.length, salidas.length],
                  backgroundColor: ["rgba(0,255,200,0.7)", "rgba(255,0,120,0.7)"],
                },
              ],
            }}
          />
        </div>

        {/* RANKING PRODUCTOS */}
        <div className="glass-dark p-8 border border-purple-400 rounded-3xl shadow-xl">
          <h2 className="text-center text-purple-300 mb-6 text-2xl font-orbitron">
            RANKING DE PRODUCTOS
          </h2>
          <Pie
            data={{
              labels: rankingLabels,
              datasets: [
                {
                  label: "Movimientos",
                  data: rankingData,
                  backgroundColor: [
                    "#00f5ff",
                    "#ff00dd",
                    "#00ff8a",
                    "#ffae00",
                    "#d400ff",
                  ],
                },
              ],
            }}
          />
        </div>

        {/* TRANSFERENCIAS */}
        <div className="glass-dark p-8 border border-emerald-400 rounded-3xl shadow-xl">
          <h2 className="text-center text-emerald-300 mb-6 text-2xl font-orbitron">
            TRANSFERENCIAS REALIZADAS
          </h2>
          <Line
            data={{
              labels: transferencias.map((t) =>
                new Date(t.fecha).toLocaleDateString("es-CL")
              ),
              datasets: [
                {
                  label: "Transferencias",
                  data: transferencias.map((t) => t.cantidad),
                  borderColor: "#00ffb7",
                  backgroundColor: "rgba(0,255,150,0.3)",
                },
              ],
            }}
          />
        </div>

        {/* AJUSTES */}
        <div className="glass-dark p-8 border border-pink-400 rounded-3xl shadow-xl">
          <h2 className="text-center text-pink-300 mb-6 text-2xl font-orbitron">
            AJUSTES DE STOCK
          </h2>
          <Bar
            data={{
              labels: ajustes.map((a) =>
                new Date(a.fecha).toLocaleDateString("es-CL")
              ),
              datasets: [
                {
                  label: "Ajustes (+/-)",
                  data: ajustes.map((a) => extraerCambio(a.descripcion)),
                  backgroundColor: "rgba(255,0,90,0.7)",
                },
              ],
            }}
          />
        </div>

      </div>
    </div>
  );
}
