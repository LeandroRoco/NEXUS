// src/pages/TransferenciasPage.jsx — TRANSFERENCIAS PRO NEXUS

import React, { useEffect, useState } from "react";
import useTransferencias from "../hooks/useTransferencias";

export default function TransferenciasPage() {
  const {
    productos,
    bodegas,
    inventarioFiltrado,
    cargarDatos,
    transferirStock,
  } = useTransferencias();

  const [bodegaOrigen, setBodegaOrigen] = useState("");
  const [bodegaDestino, setBodegaDestino] = useState("");
  const [producto, setProducto] = useState("");
  const [cantidad, setCantidad] = useState("");

  useEffect(() => {
    cargarDatos();
  }, []);

  const realizarTransferencia = async () => {
    if (!bodegaOrigen || !bodegaDestino || !producto || !cantidad) {
      alert("⚠ Debes completar todos los campos.");
      return;
    }

    if (bodegaOrigen === bodegaDestino) {
      alert("⚠ La bodega origen y destino deben ser diferentes.");
      return;
    }

    const ok = await transferirStock({
      bodega_origen: +bodegaOrigen,
      bodega_destino: +bodegaDestino,
      producto: +producto,
      cantidad: +cantidad,
    });

    if (ok) {
      alert("✅ Transferencia realizada con éxito.");
      setCantidad("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-black p-12">

      <h1 className="font-orbitron text-5xl md:text-6xl text-center bg-clip-text text-transparent 
      bg-gradient-to-r from-cyan-400 to-purple-500 tracking-widest mb-14">
        TRANSFERENCIA ENTRE BODEGAS
      </h1>

      <div className="glass-dark max-w-4xl mx-auto p-10 rounded-3xl border border-cyan-500/40">

        {/* ORIGEN */}
        <label className="text-cyan-300 font-orbitron text-xl">Bodega Origen</label>
        <select
          value={bodegaOrigen}
          onChange={(e) => setBodegaOrigen(e.target.value)}
          className="w-full p-4 bg-black/70 text-cyan-300 rounded-xl mb-6 border border-cyan-500/40"
        >
          <option value="">Seleccione una bodega</option>
          {bodegas.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nombre}
            </option>
          ))}
        </select>

        {/* DESTINO */}
        <label className="text-purple-300 font-orbitron text-xl">Bodega Destino</label>
        <select
          value={bodegaDestino}
          onChange={(e) => setBodegaDestino(e.target.value)}
          className="w-full p-4 bg-black/70 text-purple-300 rounded-xl mb-6 border border-purple-500/40"
        >
          <option value="">Seleccione una bodega</option>
          {bodegas.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nombre}
            </option>
          ))}
        </select>

        {/* PRODUCTO */}
        <label className="text-yellow-300 font-orbitron text-xl">Producto</label>
        <select
          value={producto}
          onChange={(e) => setProducto(e.target.value)}
          className="w-full p-4 bg-black/70 text-yellow-300 rounded-xl mb-6 border border-yellow-500/40"
        >
          <option value="">Seleccione un producto</option>
          {inventarioFiltrado(bodegaOrigen).map((i) => (
            <option key={i.id} value={i.producto}>
              {productos[i.producto]?.nombre} — Stock: {i.cantidad}
            </option>
          ))}
        </select>

        {/* CANTIDAD */}
        <label className="text-green-300 font-orbitron text-xl">Cantidad</label>
        <input
          type="number"
          min="1"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          className="w-full p-4 bg-black/70 text-green-300 rounded-xl mb-10 border border-green-500/40"
        />

        {/* BOTÓN */}
        <button
          onClick={realizarTransferencia}
          className="w-full py-4 bg-gradient-to-r from-cyan-400 to-purple-500 
          rounded-xl font-orbitron text-black font-bold text-2xl 
          hover:scale-105 transition-all shadow-lg shadow-cyan-500/20"
        >
          TRANSFERIR
        </button>
      </div>
    </div>
  );
}
