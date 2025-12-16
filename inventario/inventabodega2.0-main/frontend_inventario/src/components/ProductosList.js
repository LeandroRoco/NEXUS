// src/components/ProductosList.jsx → FIX STOCK + RUTA CORRECTA
import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function ProductosList({ productos, onEdit, onRefresh }) {
  const [stockData, setStockData] = useState({});

  // 🔥 Eliminar producto
  const eliminar = async (id) => {
    if (!window.confirm("¿ELIMINAR ÍTEM DEL CATÁLOGO NEURAL?")) return;
    try {
      await api.delete(`productos/${id}/`);
      onRefresh();
    } catch (err) {
      alert("ERROR: ÍTEM EN USO");
    }
  };

  // 🔥 Generar código tipo ISBN-001
  const generarCodigoISPN = (index) => {
    const num = String(index + 1).padStart(3, "0");
    return `ISBN-${num}`;
  };

  // 🔥 Cargar stock desde backend — RUTA CORREGIDA
  const cargarStock = async () => {
    try {
      const nuevoStock = {};

      for (const p of productos) {
        try {
          // 🔥🔥 RUTA CORRECTA 🔥🔥
          const res = await api.get(`producto/${p.id}/stock/`);
          nuevoStock[p.id] = res.data;
        } catch {
          nuevoStock[p.id] = { stock_total: 0, bodegas: [] };
        }
      }

      setStockData(nuevoStock);
    } catch (err) {
      console.error("Error cargando stock:", err);
    }
  };

  useEffect(() => {
    if (productos.length > 0) cargarStock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productos]);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[1300px]">
        <table className="w-full">
          {/* CABECERA */}
          <thead>
            <tr className="bg-gradient-to-r from-cyan-900/80 via-purple-900/80 to-pink-900/80 border-b-4 border-cyan-500">
              <th className="px-6 py-6 text-left font-orbitron text-2xl text-cyan-300 tracking-widest">
                NOMBRE
              </th>

              <th className="px-6 py-6 text-left font-orbitron text-2xl text-purple-300 tracking-widest">
                CÓDIGO
              </th>

              <th className="px-6 py-6 text-left font-orbitron text-2xl text-yellow-400 tracking-widest">
                PRECIO
              </th>

              {/* STOCK TOTAL */}
              <th className="px-6 py-6 text-center font-orbitron text-2xl text-pink-300 tracking-widest">
                STOCK TOTAL
              </th>

              {/* STOCK POR BODEGA */}
              <th className="px-6 py-6 text-center font-orbitron text-2xl text-green-300 tracking-widest">
                BODEGAS
              </th>

              <th className="px-6 py-6 text-center font-orbitron text-2xl text-pink-400 tracking-widest">
                ACCIONES
              </th>
            </tr>
          </thead>

          {/* CUERPO */}
          <tbody className="divide-y divide-purple-800/50">
            {productos.map((p, index) => {
              const stock = stockData[p.id];

              return (
                <tr
                  key={p.id}
                  className="hover:bg-white/5 transition-all duration-300"
                >
                  {/* NOMBRE */}
                  <td className="px-6 py-8">
                    <span className="font-orbitron text-xl text-cyan-100 tracking-wide">
                      {p.nombre.toUpperCase()}
                    </span>
                  </td>

                  {/* CÓDIGO */}
                  <td className="px-6 py-8">
                    <span className="font-orbitron text-xl text-purple-300 tracking-wider">
                      {generarCodigoISPN(index)}
                    </span>
                  </td>

                  {/* PRECIO */}
                  <td className="px-6 py-8">
                    <span className="font-orbitron text-xl text-yellow-300 font-bold">
                      ${Math.max(0, Number(p.precio)).toLocaleString("es-CL")}
                    </span>
                  </td>

                  {/* STOCK TOTAL + INDICADOR */}
                  <td className="px-6 py-8 text-center">
                    {!stock ? (
                      "…"
                    ) : (
                      <div className="flex flex-col items-center gap-1">
                        <span className="font-orbitron text-2xl font-bold text-pink-300">
                          {stock.stock_total}
                        </span>

                        {/* LÓGICA DE ESTADOS VISUALES */}
                        {(() => {
                          const total = stock.stock_total;
                          const min =
                            productos.find((pr) => pr.id === p.id)
                              ?.umbral_min ?? 0;
                          const max =
                            productos.find((pr) => pr.id === p.id)
                              ?.umbral_max ?? 0;

                          if (total < min)
                            return (
                              <span className="text-red-400 font-orbitron text-lg tracking-wider">
                                🟥 CRÍTICO
                              </span>
                            );

                          if (total < min + (max - min) * 0.3)
                            return (
                              <span className="text-orange-400 font-orbitron text-lg tracking-wider">
                                🟧 BAJO
                              </span>
                            );

                          if (total < max)
                            return (
                              <span className="text-yellow-300 font-orbitron text-lg tracking-wider">
                                🟨 MEDIO
                              </span>
                            );

                          return (
                            <span className="text-green-400 font-orbitron text-lg tracking-wider">
                              🟩 ÓPTIMO
                            </span>
                          );
                        })()}
                      </div>
                    )}
                  </td>

                  {/* STOCK POR BODEGA */}
                  <td className="px-6 py-8 text-center text-green-300">
                    {!stock ? (
                      "…"
                    ) : stock.bodegas.length === 0 ? (
                      <span className="text-gray-400 font-orbitron text-lg">
                        Sin inventario
                      </span>
                    ) : (
                      <details className="cursor-pointer">
                        <summary className="font-orbitron text-lg hover:text-green-100">
                          Ver
                        </summary>

                        <ul className="mt-2 text-gray-200 text-sm text-left px-4">
                          {stock.bodegas.map((b) => (
                            <li key={b.bodega_id}>
                              <span className="text-cyan-300">
                                {b.bodega_nombre}:
                              </span>{" "}
                              {b.cantidad}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </td>

                  {/* ACCIONES */}
                  <td className="px-6 py-8 text-center">
                    <div className="flex justify-center gap-6">
                      <button
                        onClick={() => onEdit(p)}
                        className="px-8 py-3 bg-cyan-600/80 hover:bg-cyan-500 border-2 border-cyan-400 rounded-lg font-orbitron text-lg text-white tracking-wider transform hover:scale-105 transition-all duration-200 shadow-md shadow-cyan-500/60"
                      >
                        EDITAR
                      </button>
                      <button
                        onClick={() => eliminar(p.id)}
                        className="px-8 py-3 bg-red-600/80 hover:bg-red-500 border-2 border-red-400 rounded-lg font-orbitron text-lg text-white tracking-wider transform hover:scale-105 transition-all duration-200 shadow-md shadow-red-500/60"
                      >
                        ELIMINAR
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* CATÁLOGO VACÍO */}
      {productos.length === 0 && (
        <div className="text-center py-32">
          <p className="font-orbitron text-6xl text-purple-500 opacity-40 tracking-widest">
            CATÁLOGO VACÍO
          </p>
          <p className="text-2xl text-cyan-300 mt-8 tracking-wider">
            No hay ítems registrados
          </p>
        </div>
      )}
    </div>
  );
}
