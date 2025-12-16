// src/components/InventarioModal.jsx → FINAL, SIN ERRORES, FUNCIONA CON TU BACKEND
import React, { useState, useEffect } from "react";
import api from "../api/api";

export default function InventarioModal({ item, onClose }) {
  const [bodegas, setBodegas] = useState([]);
  const [stockForm, setStockForm] = useState({});
  const [cargando, setCargando] = useState(false);

  // VALIDACIÓN SEGURA (DESPUÉS de los hooks)
  const esValido = item && item.producto && item.producto.id;
  const nombreProducto = item?.producto?.nombre || "Producto";

  // HOOKS PRIMERO (OBLIGATORIO)
  useEffect(() => {
    if (!esValido) return;

    const cargar = async () => {
      try {
        const res = await api.get("bodegas/");
        const lista = res.data || [];
        setBodegas(lista);

        const inicial = {};
        lista.forEach(b => {
          const existente = item.stock_por_bodega?.find(
            s => Number(s.bodega) === Number(b.id)
          );
          inicial[b.id] = existente ? existente.cantidad : 0;
        });
        setStockForm(inicial);
      } catch (e) {
        console.error(e);
        alert("Error cargando bodegas");
      }
    };
    cargar();
  }, [item, esValido]);

  // SI NO ES VÁLIDO → CERRAR Y SALIR
  if (!esValido) {
    onClose?.();
    return null;
  }

  const guardar = async () => {
    setCargando(true);
    try {
      for (const bodegaId in stockForm) {
        const cantidad = Number(stockForm[bodegaId]) || 0;

        // Buscar si ya existe registro
        const existeRes = await api.get(
          `inventario/?producto=${item.producto.id}&bodega=${bodegaId}`
        );
        const existe = existeRes.data[0];

        if (existe) {
          await api.put(`inventario/${existe.id}/`, {
            producto: item.producto.id,
            bodega: Number(bodegaId),
            cantidad: cantidad
          });
        } else {
          await api.post("inventario/", {
            producto: item.producto.id,
            bodega: Number(bodegaId),
            cantidad: cantidad
          });
        }
      }

      alert("STOCK ACTUALIZADO CORRECTAMENTE");
      onClose(); // Recarga el inventario en la página principal
    } catch (err) {
      console.error("Error al guardar:", err.response || err);
      alert("Error al actualizar el stock. Abre la consola (F12)");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/70">
      <div className="bg-gradient-to-br from-purple-900/90 via-black/90 to-purple-900/90 rounded-3xl border-4 border-cyan-500/80 shadow-2xl p-10 max-w-2xl w-full mx-4">
        
        <h2 className="text-center font-orbitron text-6xl text-cyan-400 mb-8 tracking-wider">
          {nombreProducto.toUpperCase()}
        </h2>

        <p className="text-center text-cyan-300 text-xl mb-10">
          Ajustar stock por bodega
        </p>

        <div className="space-y-6">
          {bodegas.map((bodega) => (
            <div
              key={bodega.id}
              className="flex justify-between items-center bg-black/60 rounded-2xl p-6 border border-purple-600 hover:border-cyan-400 transition-all"
            >
              <div>
                <p className="font-orbitron text-2xl text-purple-300">{bodega.nombre}</p>
                <p className="text-gray-400 text-sm italic">{bodega.direccion || ""}</p>
              </div>
              <input
                type="number"
                min="0"
                value={stockForm[bodega.id] ?? 0}
                onChange={(e) => setStockForm({ ...stockForm, [bodega.id]: e.target.value })}
                className="w-28 px-6 py-4 bg-cyan-900/80 border-2 border-cyan-500 rounded-xl text-cyan-300 text-3xl font-orbitron text-center focus:border-white outline-none transition-all"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-6 mt-12">
          <button
            onClick={guardar}
            disabled={cargando}
            className="flex-1 py-6 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 disabled:opacity-50 rounded-2xl font-orbitron text-3xl text-white shadow-lg transition-all"
          >
            {cargando ? "GUARDANDO..." : "ACTUALIZAR STOCK"}
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-6 bg-gray-700 hover:bg-gray-600 rounded-2xl font-orbitron text-3xl text-gray-300 transition-all"
          >
            CANCELAR
          </button>
        </div>
      </div>
    </div>
  );
}