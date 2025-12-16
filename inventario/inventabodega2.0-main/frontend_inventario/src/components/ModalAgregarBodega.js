import React, { useState } from "react";
import api from "../api/api";

export default function ModalAgregarBodega({ visible, onClose, onAdded }) {
  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const [error, setError] = useState("");

  if (!visible) return null;

  const cerrar = () => {
    setNombre("");
    setDireccion("");
    setError("");
    onClose();
  };

  const guardar = async () => {
    if (!nombre.trim()) return setError("El nombre es obligatorio.");
    if (!direccion.trim()) return setError("La dirección es obligatoria.");

    try {
      await api.post("bodegas/", { nombre, direccion });
      cerrar();
      onAdded();
    } catch (err) {
      console.error(err);
      setError("Error al crear bodega.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-slate-900 p-8 rounded-2xl border border-purple-500 w-[400px]">
        
        <h2 className="text-2xl font-orbitron text-purple-300 mb-5">➕ Agregar Bodega</h2>

        <label className="text-sm text-gray-300">Nombre</label>
        <input
          className="w-full p-3 rounded-xl bg-black/40 border border-cyan-500/40 text-white mb-4"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <label className="text-sm text-gray-300">Dirección</label>
        <input
          className="w-full p-3 rounded-xl bg-black/40 border border-cyan-500/40 text-white mb-4"
          value={direccion}
          onChange={(e) => setDireccion(e.target.value)}
        />

        {error && <p className="text-red-400 mb-4">{error}</p>}

        <div className="flex justify-end gap-3">
          <button onClick={cerrar} className="px-4 py-2 bg-gray-600 rounded-xl">Cancelar</button>
          <button onClick={guardar} className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 text-black rounded-xl">Guardar</button>
        </div>

      </div>
    </div>
  );
}
