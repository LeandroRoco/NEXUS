// src/pages/InventarioBodegaPage.jsx — FIX COMPLETO

import React, { useEffect, useState, useCallback} from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/api";

export default function InventarioBodegaPage() {
  const { id } = useParams(); // ID de la bodega seleccionada
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const cargarInventario = useCallback(async () => {
  try {
    const res = await api.get(`bodegas/${id}/inventario/`);
    setData(res.data);
  } catch (e) {
    console.error(e);
  } finally {
    setLoading(false);
  }
}, [id]);

  useEffect(() => {
  cargarInventario();
}, [cargarInventario]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-cyan-300 text-4xl font-orbitron animate-pulse">
        CARGANDO INVENTARIO...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-red-400 text-3xl font-orbitron">
        ❌ Bodega no encontrada
        <Link
          to="/dashboard-admin"
          className="mt-6 px-6 py-3 bg-cyan-500 rounded-xl text-black"
        >
          Volver
        </Link>
      </div>
    );
  }
  

  const { bodega, total_stock, items } = data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black p-10 md:p-16">
      {/* VOLVER */}
      <Link
        to="/dashboard-admin"
        className="inline-block mb-10 px-6 py-3 rounded-2xl 
                   bg-gradient-to-r from-cyan-500 to-blue-600 
                   text-black font-orbitron tracking-widest shadow-lg 
                   hover:scale-105 transition-all"
      >
        ⬅ VOLVER AL DASHBOARD
      </Link>

      {/* TÍTULO */}
      <h1 className="font-orbitron text-4xl md:text-5xl text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 tracking-[0.3em] mb-4">
        INVENTARIO — {bodega.nombre}
      </h1>

      <p className="text-center text-gray-300 mb-10">
        Stock total:{" "}
        <span className="font-orbitron text-3xl text-emerald-300">
          {total_stock}
        </span>
      </p>

      {/* TABLA */}
      <div className="max-w-6xl mx-auto glass-dark rounded-3xl border border-cyan-500/40 p-6">
        <table className="w-full text-left text-gray-200">
          <thead>
            <tr className="text-cyan-300 uppercase text-sm tracking-widest border-b border-cyan-500/30">
              <th className="py-3 px-4">Producto</th>
              <th className="py-3 px-4">Código</th>
              <th className="py-3 px-4">Cantidad</th>
              <th className="py-3 px-4">Estado</th>
            </tr>
          </thead>

          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center text-gray-400">
                  Esta bodega no tiene productos registrados.
                </td>
              </tr>
            ) : (
              items.map((i) => {
                let estado = "OK";
                let clase = "text-emerald-400";

                if (i.cantidad <= i.producto.umbral_min) {
                  estado = "CRÍTICO";
                  clase = "text-red-400";
                }
                if (i.cantidad >= i.producto.umbral_max) {
                  estado = "SOBRESTOCK";
                  clase = "text-amber-400";
                }

                return (
                  <tr
                    key={i.id}
                    className="border-b border-white/10 hover:bg-white/5 transition"
                  >
                    <td className="py-4 px-4 font-bold text-cyan-300">
                      {i.producto.nombre}
                    </td>
                    <td className="py-4 px-4">{i.producto.codigo}</td>
                    <td className="py-4 px-4 font-orbitron text-xl">
                      {i.cantidad}
                    </td>
                    <td className="py-4 px-4 font-orbitron text-lg">
                      <span className={clase}>{estado}</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
