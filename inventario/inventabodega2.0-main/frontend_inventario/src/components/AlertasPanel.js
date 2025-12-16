// ALERTAS VISUALES FLOTANTES
import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function AlertasPanel() {
  const [alertas, setAlertas] = useState([]);

  useEffect(() => {
    cargarAlertas();
    const interval = setInterval(cargarAlertas, 15000); // refresca cada 15s
    return () => clearInterval(interval);
  }, []);

  const cargarAlertas = async () => {
    try {
      const res = await api.get("alertas/recientes/");
      setAlertas(res.data);
    } catch (e) {
      console.error("Error alertas:", e);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 space-y-4">
      {alertas.map((a) => (
        <div
          key={a.id}
          className="p-4 px-6 bg-black/70 backdrop-blur-xl border border-red-400 text-red-300 rounded-2xl shadow-xl animate-pulse"
        >
          <p className="font-bold">{a.mensaje}</p>
          <p className="text-sm opacity-80">{a.fecha}</p>
        </div>
      ))}
    </div>
  );
}
