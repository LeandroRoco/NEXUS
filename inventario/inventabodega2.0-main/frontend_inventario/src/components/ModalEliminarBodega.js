import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function ModalEliminarBodega({ visible, bodega, onClose, onDeleted, inventario }) {
  const [tieneStock, setTieneStock] = useState(false);

  useEffect(() => {
    if (bodega) {
      // Verificar si la bodega tiene stock en el inventario global
      const stockTotal = inventario
        .filter((i) => i.bodega === bodega.id)
        .reduce((sum, i) => sum + i.cantidad, 0);

      setTieneStock(stockTotal > 0);
    }
  }, [bodega, inventario]);

  if (!visible) return null;

  const eliminar = async () => {
    if (tieneStock) return; // Protección fuerte

    try {
      await api.delete(`bodegas/${bodega.id}/`);
      onDeleted();
      onClose();
    } catch (err) {
      console.error(err);
      alert("No se pudo eliminar la bodega.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-slate-900 p-8 w-[380px] rounded-xl border border-red-500">

        <h2 className="text-2xl font-orbitron text-red-400 mb-4 flex items-center gap-2">
          🗑️ Eliminar Bodega
        </h2>

        {/* MENSAJE PRINCIPAL */}
        {!tieneStock ? (
          <p className="text-gray-300 mb-6">
            ¿Estás seguro de eliminar <strong>{bodega.nombre}</strong>?  
            Esta acción es permanente.
          </p>
        ) : (
          <p className="text-red-300 mb-6 font-semibold">
            ⚠️ Esta bodega NO puede eliminarse porque aún tiene stock registrado.
            <br /><br />
            Debes mover o eliminar todo el stock antes de proceder.
          </p>
        )}

        {/* BOTONES */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 rounded-xl hover:bg-gray-500 transition"
          >
            Cancelar
          </button>

          <button
            onClick={eliminar}
            disabled={tieneStock}
            className={`px-4 py-2 rounded-xl transition ${
              tieneStock
                ? "bg-red-900 cursor-not-allowed opacity-50"
                : "bg-red-600 hover:bg-red-500"
            }`}
          >
            Eliminar
          </button>
        </div>

      </div>
    </div>
  );
}
