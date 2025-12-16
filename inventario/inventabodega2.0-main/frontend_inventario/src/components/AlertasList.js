import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function AlertasList() {
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==========================
  //  Cargar alertas reales
  // ==========================
  useEffect(() => {
    const cargarAlertas = async () => {
      try {
        const res = await api.get("alertas/");
        setAlertas(res.data);
      } catch (error) {
        console.error("Error cargando alertas:", error);
        alert("❌ Error cargando alertas del servidor");
      } finally {
        setLoading(false);
      }
    };

    cargarAlertas();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-cyan-300 text-4xl">
        Cargando alertas...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-black to-purple-900 p-10">
      <div className="max-w-5xl mx-auto">

        {/* TITULO */}
        <h1 className="text-6xl font-black text-center bg-gradient-to-r from-red-400 to-yellow-500 bg-clip-text text-transparent drop-shadow-2xl mb-10">
          ⚠ ALERTAS DE INVENTARIO
        </h1>

        {/* CONTENEDOR */}
        <div className="space-y-6">
          {alertas.length === 0 ? (
            <div className="text-center text-white/60 text-2xl">
              No hay alertas activas 🎉
            </div>
          ) : (
            alertas.map((a) => (
              <div
                key={a.id}
                className="backdrop-blur-xl bg-black/40 border-2 border-red-500/40 rounded-2xl p-6 shadow-lg hover:border-yellow-400 transition"
              >
                <h2 className="text-3xl font-bold text-red-400 mb-2">
                  {a.tipo}
                </h2>

                <p className="text-xl text-white">
                  📦 Producto:{" "}
                  <span className="text-yellow-300 font-bold">
                    {a.producto_nombre}
                  </span>
                </p>

                <p className="text-xl text-white mt-2">
                  🏬 Bodega:{" "}
                  <span className="text-cyan-300 font-bold">
                    {a.bodega_nombre}
                  </span>
                </p>

                <p className="text-sm text-white/50 mt-3">
                  Fecha: {new Date(a.fecha).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
