// src/pages/EntradasSalidasPage.jsx — MÓDULO ENTRADAS/SALIDAS NEXUS PRO
import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function EntradasSalidasPage() {
  const [bodegas, setBodegas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [inventario, setInventario] = useState([]);

  const [bodega, setBodega] = useState("");
  const [producto, setProducto] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [tipo, setTipo] = useState("INGRESO"); // ingreso o salida

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [bodRes, prodRes, invRes] = await Promise.all([
        api.get("bodegas/"),
        api.get("productos/"),
        api.get("inventario/")
      ]);

      setBodegas(bodRes.data);
      setProductos(prodRes.data);
      setInventario(invRes.data);
    } catch (err) {
      console.error(err);
      alert("Error cargando datos");
    }
  };

  const inventarioBodega = inventario.filter(
    (i) => i.bodega === parseInt(bodega)
  );

  const stockActual =
    inventarioBodega.find((i) => i.producto === parseInt(producto))?.cantidad ||
    0;

  const registrarMovimiento = async () => {
    if (!bodega || !producto || !cantidad) {
      alert("Completa todos los campos");
      return;
    }

    if (tipo === "SALIDA" && stockActual < cantidad) {
      alert("Stock insuficiente para realizar salida");
      return;
    }

    try {
      const respuesta = await api.post("movimientos/", {
        tipo,
        producto,
        origen: tipo === "SALIDA" ? bodega : null,
        destino: tipo === "INGRESO" ? bodega : null,
        cantidad,
      });

      alert("Movimiento registrado correctamente");
      setCantidad("");
      cargarDatos();
    } catch (err) {
      console.error(err);
      alert("Error al registrar el movimiento");
    }
  };

  return (
    <div className="min-h-screen p-16 bg-gradient-to-br from-gray-900 via-purple-900/20 to-black">

      <h1 className="font-orbitron text-6xl text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-12">
        ENTRADAS Y SALIDAS
      </h1>

      <div className="max-w-4xl mx-auto glass-dark p-10 rounded-3xl border border-cyan-500">

        {/* SELECTOR DE TIPO */}
        <div className="mb-8 flex justify-center gap-10">
          <button
            className={`px-6 py-3 rounded-xl text-xl font-bold ${
              tipo === "INGRESO"
                ? "bg-green-400 text-black shadow-green-400 shadow-lg"
                : "bg-black border border-green-400 text-green-300"
            }`}
            onClick={() => setTipo("INGRESO")}
          >
            INGRESO
          </button>

          <button
            className={`px-6 py-3 rounded-xl text-xl font-bold ${
              tipo === "SALIDA"
                ? "bg-red-400 text-black shadow-red-400 shadow-lg"
                : "bg-black border border-red-400 text-red-300"
            }`}
            onClick={() => setTipo("SALIDA")}
          >
            SALIDA
          </button>
        </div>

        {/* BODEGA */}
        <label className="font-orbitron text-cyan-300 text-xl">Bodega</label>
        <select
          onChange={(e) => setBodega(e.target.value)}
          className="w-full p-3 bg-black text-cyan-300 rounded-xl mb-6"
        >
          <option value="">Seleccionar...</option>
          {bodegas.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nombre}
            </option>
          ))}
        </select>

        {/* PRODUCTO */}
        <label className="font-orbitron text-purple-300 text-xl">Producto</label>
        <select
          onChange={(e) => setProducto(e.target.value)}
          className="w-full p-3 bg-black text-purple-300 rounded-xl mb-6"
        >
          <option value="">Seleccionar...</option>
          {inventarioBodega.map((i) => (
            <option key={i.id} value={i.producto}>
              {productos.find((p) => p.id === i.producto)?.nombre}
            </option>
          ))}
        </select>

        {/* STOCK */}
        {bodega && producto && (
          <p className="text-center text-yellow-400 text-xl mb-4">
            Stock Actual: <span className="font-bold">{stockActual}</span>
          </p>
        )}

        {/* CANTIDAD */}
        <label className="font-orbitron text-green-300 text-xl">Cantidad</label>
        <input
          type="number"
          min="1"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          className="w-full p-3 bg-black text-green-300 rounded-xl mb-6"
        />

        {/* BOTÓN GUARDAR */}
        <button
          onClick={registrarMovimiento}
          className="w-full py-4 bg-gradient-to-r from-cyan-400 to-purple-500 text-black font-orbitron text-2xl rounded-xl hover:scale-105 transition-all"
        >
          GUARDAR {tipo}
        </button>
      </div>
    </div>
  );
}
