// src/pages/ActualizarStockPage.jsx → NEXUS CYBERPUNK v2.0
import React from "react";
import ActualizarStock from "../components/ActualizarStock";

export default function ActualizarStockPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Fondo galáctico + efectos CRT */}
      <div className="fixed inset-0 bg-grid-pattern opacity-10" />
      <div className="fixed inset-0 bg-scanlines opacity-10" />

      {/* Título épico flotante */}
      <div className="relative z-20 text-center pt-12 pb-8">
        <h1 className="font-orbitron text-7xl md:text-9xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 text-glow-cyan animate-pulse">
          ACTUALIZAR STOCK
        </h1>
        <p className="text-2xl md:text-4xl text-cyan-300 mt-4 tracking-widest opacity-80">
          SINCRONIZACIÓN NEURAL CON DATACORE
        </p>
      </div>

      {/* Panel central flotante glassmorphism con neón */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 pb-20">
        <div className="w-full max-w-6xl glass-dark rounded-3xl border-2 neon-purple overflow-hidden shadow-2xl hover-scale">
          {/* Borde neón animado */}
          <div className="absolute inset-0 rounded-3xl border-4 border-transparent bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 opacity-30 blur-xl animate-pulse" />
          
          <div className="relative p-8 md:p-12">
            <ActualizarStock />
          </div>
        </div>
      </div>

      {/* Partículas flotantes de fondo (opcional, puro estilo) */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-cyan-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-ping-slow" />
        <div className="absolute bottom-32 right-32 w-80 h-80 bg-purple-600 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-ping-slow delay-1000" />
      </div>
    </div>
  );
}