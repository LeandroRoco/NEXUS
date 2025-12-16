import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function ModalEditarBodega({ visible, onClose, onUpdated, bodega }) {
  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");

  useEffect(() => {
    if (bodega) {
      setNombre(bodega.nombre);
      setDireccion(bodega.direccion);
    }
  }, [bodega]);

  if (!visible) return null;

  const guardar = async () => {
    try {
      await api.put(`bodegas/${bodega.id}/`, { nombre, direccion });
      onUpdated();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Error al editar la bodega");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

      <div className="bg-slate-900 p-8 w-[400px] rounded-2xl border border-yellow-400">

        <h2 className="text-2xl font-orbitron text-yellow-300 mb-4">✏️ Editar Bodega</h2>

        <label className="text-sm">Nombre</label>
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="w-full p-3 rounded-xl bg-black/40 border border-yellow-400/40 text-white mb-4"
        />

        <label className="text-sm">Dirección</label>
        <input
          value={direccion}
          onChange={(e) => setDireccion(e.target.value)}
          className="w-full p-3 rounded-xl bg-black/40 border border-yellow-400/40 text-white mb-4"
        />

        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 bg-gray-700 rounded-xl">Cancelar</button>
          <button onClick={guardar} className="px-4 py-2 bg-yellow-400 text-black rounded-xl">Guardar</button>
        </div>

      </div>

    </div>
  );
}
