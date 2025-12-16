// src/components/BodegasFormModal.jsx → VERSIÓN FINAL 100% FUNCIONAL Y SIN ERRORES
import React, { useState, useEffect } from "react";
import api from "../api/api";

export default function BodegasFormModal({ bodega, onClose }) {
  const [form, setForm] = useState({ nombre: "", direccion: "" });

  // CORREGIDO: dependencia correcta del useEffect
  useEffect(() => {
    if (bodega) {
      setForm({
        nombre: bodega.nombre || "",
        direccion: bodega.direccion || "",
      });
    }
  }, [bodega]); // ← Era [bode modal] → ahora está bien

  const guardar = async () => {
    try {
      if (bodega) {
        await api.put(`bodegas/${bodega.id}/`, form);
      } else {
        await api.post("bodegas/", form);
      }
      onClose(); // Cierra el modal y recarga la lista desde la página padre
    } catch (err) {
      alert("Error al guardar la bodega");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/70">
      <div className="relative w-full max-w-2xl mx-4">
        <div className="bg-gradient-to-br from-gray-900 via-purple-900/30 to-gray-900 rounded-3xl border border-purple-500/60 shadow-2xl p-10">

          <h2 className="text-center font-orbitron text-5xl md:text-6xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-12">
            {bodega ? "EDITAR BODEGA" : "NUEVA BODEGA"}
          </h2>

          <div className="space-y-10">

            <div>
              <label className="block text-cyan-400 font-orbitron text-xl tracking-wider mb-2">
                NOMBRE DE LA BODEGA
              </label>
              <input
                type="text"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="w-full px-8 py-6 bg-black/80 border-2 border-cyan-500 rounded-2xl text-cyan-300 text-2xl font-orbitron tracking-wider focus:outline-none focus:border-cyan-300 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-purple-400 font-orbitron text-xl tracking-wider mb-2">
                DIRECCIÓN (OPCIONAL)
              </label>
              <input
                type="text"
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                className="w-full px-8 py-6 bg-black/80 border-2 border-purple-500 rounded-2xl text-purple-300 text-2xl font-orbitron tracking-wider focus:outline-none focus:border-purple-300 transition-all"
                placeholder="Ej: Av. Siempre Viva 123, Santiago"
              />
            </div>

            <div className="flex gap-6 pt-8">
              <button
                onClick={guardar}
                className="flex-1 py-6 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 rounded-2xl font-orbitron text-3xl text-white tracking-widest shadow-lg shadow-cyan-500/60 transition-all duration-300"
              >
                {bodega ? "GUARDAR CAMBIOS" : "CREAR BODEGA"}
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-6 bg-gray-700 hover:bg-gray-600 rounded-2xl font-orbitron text-3xl text-gray-300 tracking-widest transition-all duration-300"
              >
                CANCELAR
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}