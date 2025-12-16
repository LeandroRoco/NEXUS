// src/pages/NuevoProductoConStock.jsx
import React, { useState, useEffect } from "react";
import api from "../api/api";

export default function NuevoProductoConStock() {
  const [bodegas, setBodegas] = useState([]);
  const [form, setForm] = useState({
    nombre: "",
    codigo: "",
    precio: "",
    stockPorBodega: [{ bodega: "", cantidad: "" }]
  });

  useEffect(() => {
    api.get("bodegas/").then(res => setBodegas(res.data));
  }, []);

  const agregarBodega = () => {
    setForm({
      ...form,
      stockPorBodega: [...form.stockPorBodega, { bodega: "", cantidad: "" }]
    });
  };

  const guardar = async () => {
    try {
      // 1. Crear producto
      const prodRes = await api.post("productos/", {
        nombre: form.nombre,
        codigo: form.codigo,
        precio: form.precio,
      });

      const productoId = prodRes.data.id;

      // 2. Crear stock en cada bodega
      for (const item of form.stockPorBodega) {
        if (item.bodega && item.cantidad > 0) {
          await api.post("inventario/", {
            producto: productoId,
            bodega: item.bodega,
            cantidad: Number(item.cantidad)
          });
        }
      }

      alert("Producto creado con stock en múltiples bodegas");
      // Redirigir o limpiar formulario
    } catch (err) {
      alert("Error al guardar");
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 py-16">
      <div className="max-w-4xl mx-auto bg-black/80 rounded-3xl border border-cyan-500/50 p-12">
        <h1 className="text-center font-orbitron text-6xl text-cyan-400 mb-12">
          NUEVO PRODUCTO + STOCK
        </h1>

        <input
          placeholder="Nombre del libro"
          className="w-full mb-6 px-6 py-4 bg-gray-900 border border-cyan-600 rounded-xl text-xl"
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
        />
        <input
          placeholder="Código"
          className="w-full mb-6 px-6 py-4 bg-gray-900 border border-cyan-600 rounded-xl text-xl"
          onChange={(e) => setForm({ ...form, codigo: e.target.value })}
        />
        <input
          placeholder="Precio"
          type="number"
          className="w-full mb-10 px-6 py-4 bg-gray-900 border border-cyan-600 rounded-xl text-xl"
          onChange={(e) => setForm({ ...form, precio: e.target.value })}
        />

        <h2 className="text-3xl text-purple-400 mb-6">Stock por bodega</h2>

        {form.stockPorBodega.map((item, i) => (
          <div key={i} className="flex gap-4 mb-4 items-center">
            <select
              className="flex-1 px-6 py-4 bg-gray-900 border border-cyan-600 rounded-xl text-lg"
              value={item.bodega}
              onChange={(e) => {
                const nuevo = [...form.stockPorBodega];
                nuevo[i].bodega = e.target.value;
                setForm({ ...form, stockPorBodega: nuevo });
              }}
            >
              <option value="">Seleccionar bodega</option>
              {bodegas.map(b => (
                <option key={b.id} value={b.id}>{b.nombre}</option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Cantidad"
              className="w-32 px-6 py-4 bg-gray-900 border border-cyan-600 rounded-xl text-center"
              value={item.cantidad}
              onChange={(e) => {
                const nuevo = [...form.stockPorBodega];
                nuevo[i].cantidad = e.target.value;
                setForm({ ...form, stockPorBodega: nuevo });
              }}
            />
          </div>
        ))}

        <button onClick={agregarBodega} className="mb-8 text-cyan-400 underline">
          + Agregar otra bodega
        </button>

        <button
          onClick={guardar}
          className="w-full py-6 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-2xl font-orbitron text-3xl text-white shadow-lg"
        >
          CREAR PRODUCTO + STOCK
        </button>
      </div>
    </div>
  );
}