// src/pages/MovimientosPage.jsx — NEXUS CYBERPUNK 4.0
import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function MovimientosPage() {
  const [movs, setMovs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargar();
  }, []);

  const cargar = async () => {
    setLoading(true);
    try {
      const res = await api.get("movimientos/");
      setMovs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-black p-16">
      <h1 className="font-orbitron text-7xl text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 tracking-widest mb-16">
        MOVIMIENTOS DEL SISTEMA
      </h1>

      <div className="glass-dark border neon-cyan rounded-3xl p-10 max-w-7xl mx-auto overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-black/40 border-b border-cyan-500">
              <th className="p-5 text-cyan-300 font-orbitron tracking-widest">Producto</th>
              <th className="p-5 text-purple-300 font-orbitron tracking-widest">Tipo</th>
              <th className="p-5 text-yellow-300 font-orbitron tracking-widest">Origen</th>
              <th className="p-5 text-emerald-300 font-orbitron tracking-widest">Destino</th>
              <th className="p-5 text-pink-300 font-orbitron tracking-widest">Cantidad</th>
              <th className="p-5 text-blue-300 font-orbitron tracking-widest">Fecha</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-cyan-900">
            {movs.map((m) => (
              <tr
                key={m.id}
                className="hover:bg-white/10 transition-all duration-300 hover-scale"
              >
                <td className="p-5 text-cyan-200">{m.producto_nombre}</td>
                <td className="p-5 text-purple-300 font-bold">{m.tipo}</td>
                <td className="p-5 text-yellow-300">{m.origen_nombre || "-"}</td>
                <td className="p-5 text-emerald-300">{m.destino_nombre || "-"}</td>
                <td className="p-5 text-pink-300 font-bold">{m.cantidad}</td>
                <td className="p-5 text-blue-300">
                  {new Date(m.fecha).toLocaleString("es-CL")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {loading && (
          <div className="text-center py-20">
            <p className="text-4xl text-cyan-300 font-orbitron animate-pulse">
              CARGANDO MOVIMIENTOS...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
