// src/pages/TransferenciasHistorialPage.jsx — NEXUS PRO HISTORIAL TRANSFERENCIAS
import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function TransferenciasHistorialPage() {
  const [transferencias, setTransferencias] = useState([]);
  const [filtroBodega, setFiltroBodega] = useState("");
  const [filtroProducto, setFiltroProducto] = useState("");

  useEffect(() => {
    cargarHistorial();
  }, []);

  const cargarHistorial = async () => {
    try {
      const res = await api.get("transferencias/historial/");
      setTransferencias(res.data);
    } catch (err) {
      console.error("Error cargando historial:", err);
      alert("Error al cargar historial");
    }
  };

  const filtradas = transferencias.filter((t) => {
    return (
      (filtroBodega === "" ||
        t.origen_nombre.toLowerCase().includes(filtroBodega.toLowerCase()) ||
        t.destino_nombre.toLowerCase().includes(filtroBodega.toLowerCase())) &&
      (filtroProducto === "" ||
        t.producto_nombre.toLowerCase().includes(filtroProducto.toLowerCase()))
    );
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-black p-16">
      <h1 className="font-orbitron text-6xl text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-12">
        HISTORIAL DE TRANSFERENCIAS
      </h1>

      {/* FILTROS */}
      <div className="max-w-5xl mx-auto mb-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <input
          type="text"
          placeholder="Filtrar por bodega..."
          onChange={(e) => setFiltroBodega(e.target.value)}
          className="p-4 bg-black/60 rounded-2xl border border-cyan-400 text-cyan-300"
        />
        <input
          type="text"
          placeholder="Filtrar por producto..."
          onChange={(e) => setFiltroProducto(e.target.value)}
          className="p-4 bg-black/60 rounded-2xl border border-purple-400 text-purple-300"
        />
      </div>

      {/* TABLA */}
      <div className="glass-dark rounded-3xl border border-cyan-500 max-w-7xl mx-auto overflow-hidden">
        <table className="w-full text-center">
          <thead>
            <tr className="bg-black/40 border-b border-cyan-500">
              <th className="p-5 text-cyan-300">Producto</th>
              <th className="p-5 text-purple-300">Origen</th>
              <th className="p-5 text-emerald-300">Destino</th>
              <th className="p-5 text-yellow-300">Cantidad</th>
              <th className="p-5 text-pink-300">Fecha</th>
              <th className="p-5 text-blue-300">Usuario</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.map((t) => (
              <tr
                key={t.id}
                className="hover:bg-white/10 transition-all duration-300"
              >
                <td className="p-4 text-cyan-100">{t.producto_nombre}</td>
                <td className="p-4 text-purple-100">{t.origen_nombre}</td>
                <td className="p-4 text-emerald-100">{t.destino_nombre}</td>
                <td className="p-4 text-yellow-300 font-bold">
                  {t.cantidad}
                </td>
                <td className="p-4 text-pink-200">
                  {new Date(t.fecha).toLocaleString("es-CL")}
                </td>
                <td className="p-4 text-blue-200">
                  {t.usuario || "Sistema"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtradas.length === 0 && (
          <p className="text-center text-gray-400 py-10 text-xl">
            No se encontraron transferencias...
          </p>
        )}
      </div>
    </div>
  );
}
