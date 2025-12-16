// src/pages/InventarioPage.jsx — INVENTARIO GLOBAL PRO V2 🔥
import React, { useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function InventarioPage() {
  const [inventario, setInventario] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buscar, setBuscar] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    cargarInventario();
  }, []);

  const cargarInventario = async () => {
    try {
      const res = await api.get("inventario_global/");
      setInventario(res.data || []);
    } catch (e) {
      console.error("Error cargando inventario global:", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-cyan-300 text-4xl font-orbitron animate-pulse">
        CARGANDO INVENTARIO GLOBAL...
      </div>
    );
  }

  // FILTRO DE PRODUCTOS
  const filtrados = inventario.filter((i) =>
    i.producto.nombre.toLowerCase().includes(buscar.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-900 to-black p-10 md:p-16">
      {/* BOTÓN VOLVER SOLO PARA BODEGUERO */}
      {user?.rol === "BODEGUERO" && (
        <div className="mb-10">
          <Link
            to="/dashboard-bodeguero"
            className="inline-block px-6 py-3 rounded-2xl 
            bg-gradient-to-r from-cyan-500 to-blue-600 
            text-black font-orbitron tracking-widest text-sm
            shadow-lg hover:shadow-cyan-400/40 hover:scale-105 active:scale-95 
            transition-all duration-300"
          >
            ⬅ VOLVER AL PANEL DEL BODEGUERO
          </Link>
        </div>
      )}

      {/* TÍTULO */}
      <h1 className="font-orbitron text-5xl text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 tracking-widest mb-12">
        INVENTARIO GLOBAL
      </h1>

      {/* BUSCADOR */}
      <div className="max-w-3xl mx-auto mb-10">
        <input
          type="text"
          placeholder="Buscar producto..."
          value={buscar}
          onChange={(e) => setBuscar(e.target.value)}
          className="w-full px-5 py-3 rounded-2xl bg-slate-900/80 text-cyan-200 
          border border-cyan-500/40 focus:border-cyan-300 focus:ring-2 
          focus:ring-cyan-400 outline-none transition"
        />
      </div>

      {/* TABLA */}
      <div className="max-w-6xl mx-auto rounded-3xl glass-dark border border-cyan-500/40 p-6 shadow-xl shadow-black/60">
        <table className="w-full text-gray-200">
          <thead>
            <tr className="text-cyan-300 uppercase text-sm tracking-widest border-b border-cyan-500/30">
              <th className="py-3 px-4">Producto</th>
              <th className="py-3 px-4">Código</th>
              <th className="py-3 px-4">Stock Total</th>
              <th className="py-3 px-4">Estado</th>
              <th className="py-3 px-4 text-center">Detalle por Bodega</th>
            </tr>
          </thead>

          <tbody>
            {filtrados.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="text-center py-10 text-gray-500 italic"
                >
                  No se encontraron productos.
                </td>
              </tr>
            )}

            {filtrados.map((item) => {
              const { producto, stock_total, stock_por_bodega } = item;

              // Estado visual
              let estado = "OK";
              let estadoColor = "text-emerald-400";

              if (stock_total <= producto.umbral_min) {
                estado = "CRÍTICO";
                estadoColor = "text-red-400 font-bold";
              } else if (stock_total >= producto.umbral_max) {
                estado = "SOBRESTOCK";
                estadoColor = "text-amber-400 font-semibold";
              }

              return (
                <tr
                  key={producto.id}
                  className="border-b border-white/10 hover:bg-white/5 transition"
                >
                  {/* PRODUCTO */}
                  <td className="py-4 px-4 font-bold text-cyan-300">
                    {producto.nombre}
                  </td>

                  {/* CÓDIGO */}
                  <td className="py-4 px-4">{producto.codigo}</td>

                  {/* STOCK TOTAL */}
                  <td className="py-4 px-4 font-orbitron text-xl">
                    {stock_total}
                  </td>

                  {/* ESTADO */}
                  <td className="py-4 px-4 font-orbitron text-lg">
                    <span className={estadoColor}>{estado}</span>
                  </td>

                  {/* DETALLE POR BODEGA */}
                  <td className="py-4 px-4">
                    <details className="cursor-pointer">
                      <summary className="text-cyan-300 hover:text-cyan-200 transition">
                        Ver bodegas
                      </summary>

                      <div className="mt-3 space-y-3">
                        {stock_por_bodega.length === 0 && (
                          <p className="text-gray-400">
                            Este producto no tiene registro en bodegas.
                          </p>
                        )}

                        {stock_por_bodega.map((bodega) => (
                          <div
                            key={bodega.bodega_id}
                            className="bg-slate-800/60 p-3 rounded-xl border border-slate-700 shadow-md"
                          >
                            <div className="flex justify-between">
                              <p className="text-cyan-200 font-bold">
                                {bodega.bodega_nombre}
                              </p>

                              <span
                                className={`font-orbitron text-lg ${
                                  bodega.cantidad > 0
                                    ? "text-purple-300"
                                    : "text-red-400"
                                }`}
                              >
                                {bodega.cantidad}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </details>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
