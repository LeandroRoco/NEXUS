// src/pages/AlertasPage.jsx → NEXUS CYBERPUNK v2.0 – ALERTAS NEURALES
import React from "react";
import AlertasList from "../components/AlertasList";

export default function AlertasPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* FONDO GALÁCTICO + GRID + SCANLINES */}
      <div className="fixed inset-0 bg-grid-pattern opacity-15" />
      <div className="fixed inset-0 bg-scanlines opacity-20" />

      {/* EFECTO DE ESCANEO ROJO (solo en alertas) */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-red-900/20 via-transparent to-red-900/20 animate-pulse" />
        <div className="absolute top-0 left-0 right-0 h-1 bg-red-600 shadow-lg shadow-red-600/80 animate-ping" />
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-600 shadow-lg shadow-red-600/80 animate-ping" />
      </div>

      {/* TÍTULO DE ALERTA MÁXIMA */}
      <div className="relative z-20 text-center pt-10 pb-8">
        <h1 className="font-orbitron text-7xl md:text-9xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-orange-600 to-red-700 text-glow-pink animate-pulse drop-shadow-2xl">
          ALERTAS DEL SISTEMA
        </h1>
        <p className="text-3xl md:text-5xl text-red-400 mt-6 tracking-widest font-light opacity-90">
          DETECCIÓN NEURAL EN TIEMPO REAL
        </p>
        <div className="mt-8 inline-block px-12 py-4 bg-red-900/60 border-4 border-red-600 rounded-2xl">
          <span className="font-orbitron text-4xl text-red-300 tracking-widest animate-pulse">
            MODO VIGILANCIA ACTIVO
          </span>
        </div>
      </div>

      {/* PANEL PRINCIPAL DE ALERTAS – GLASSMORPHISM ROJO OSCURO */}
      <div className="relative z-10 flex items-start justify-center min-h-screen px-4 pb-20 pt-10">
        <div className="w-full max-w-7xl glass-dark rounded-3xl overflow-hidden border-4 neon-pink shadow-2xl hover-scale">
          {/* Borde animado de peligro */}
          <div className="absolute inset-0 rounded-3xl border-8 border-transparent bg-gradient-to-r from-red-600 via-transparent to-red-600 opacity-40 blur-xl animate-pulse" />
          
          {/* Contenido */}
          <div className="relative p-8 md:p-12 backdrop-blur-sm">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-red-600 rounded-full animate-ping" />
              <h2 className="font-orbitron text-4xl text-red-400 tracking-wider">
                REGISTRO DE INCIDENCIAS CRÍTICAS
              </h2>
              <div className="w-12 h-12 bg-red-600 rounded-full animate-ping" />
            </div>

            {/* Aquí va tu componente original, ahora en el infierno cyberpunk */}
            <div className="mt-8">
              <AlertasList />
            </div>
          </div>
        </div>
      </div>

      {/* PARTÍCULAS DE ALERTA FLOTANTES */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-32 left-20 w-80 h-80 bg-red-700 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-ping-slow" />
        <div className="absolute bottom-40 right-32 w-96 h-96 bg-orange-700 rounded-full mix-blend-screen filter blur-3xl opacity-25 animate-ping-slow delay-700" />
      </div>
    </div>
  );
}