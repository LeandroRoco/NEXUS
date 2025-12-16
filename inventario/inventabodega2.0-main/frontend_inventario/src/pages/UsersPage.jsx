// src/pages/UsersPage.jsx → NEXUS CYBERPUNK v9.0 – DIRECTORIO NEURAL DE OPERATIVOS
import React from "react";
import UsersList from "../components/UsersList";

export default function UsersPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* FONDO GALÁCTICO + GRID + SCANLINES */}
      <div className="fixed inset-0 bg-grid-pattern opacity-15" />
      <div className="fixed inset-0 bg-scanlines opacity-20" />

      {/* EFECTO DE ESCANEO BIOMÉTRICO */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-900/10 to-transparent animate-pulse" />
        <div className="absolute top-0 left-0 right-0 h-1 bg-cyan-500 shadow-lg shadow-cyan-500/80 animate-ping" />
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-600 shadow-lg shadow-purple-600/80 animate-ping" />
      </div>

      {/* TÍTULO SUPREMO — DIRECTORIO NEURAL */}
      <div className="relative z-20 text-center pt-12 pb-10">
        <h1 className="font-orbitron text-9xl md:text-[12rem] font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-600 text-glow-cyan drop-shadow-2xl animate-pulse glitch select-none">
          DIRECTORIO NEURAL
        </h1>
        <p className="text-4xl md:text-6xl text-cyan-300 mt-6 tracking-widest opacity-90 font-light">
          OPERATIVOS · NETRUNNERS · SOLOS · FIXERS
        </p>
        <div className="mt-10 inline-block px-24 py-8 bg-gradient-to-r from-purple-900/90 via-cyan-900/90 to-pink-900/90 border-8 border-purple-500 rounded-3xl backdrop-blur-2xl shadow-2xl">
          <span className="font-orbitron text-6xl text-purple-300 tracking-widest animate-pulse">
            ACCESO RESTRINGIDO — NIVEL OMEGA
          </span>
        </div>
      </div>

      {/* PANEL CENTRAL — ARCHIVO CLASIFICADO */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pb-20">
        <div className="glass-dark rounded-3xl overflow-hidden border-8 neon-purple shadow-2xl">
          {/* Borde clasificado */}
          <div className="absolute inset-0 rounded-3xl border-12 border-transparent bg-gradient-to-br from-purple-600 via-pink-600 to-cyan-600 opacity-60 blur-3xl animate-pulse" />
          
          {/* Etiqueta clasificada */}
          <div className="absolute top-0 left-0 right-0 bg-red-900/90 border-b-8 border-red-600 py-4">
            <p className="text-center font-orbitron text-4xl text-red-300 tracking-widest animate-pulse">
              CLASIFICADO — SOLO PERSONAL AUTORIZADO
            </p>
          </div>

          {/* Contenido del directorio */}
          <div className="relative pt-24 pb-12 px-8">
            <div className="backdrop-blur-xl bg-black/40 rounded-3xl p-10 border-4 border-purple-500/60">
              <UsersList />
            </div>
          </div>

          {/* Etiqueta inferior */}
          <div className="absolute bottom-0 left-0 right-0 bg-red-900/90 border-t-8 border-red-600 py-4">
            <p className="text-center font-orbitron text-3xl text-red-400 tracking-widest">
              NEXUS CORPORATION — 2077
            </p>
          </div>
        </div>
      </div>

      {/* PARTÍCULAS BIOMÉTRICAS */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute w-3 h-3 bg-purple-400 rounded-full animate-ping-slow"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              boxShadow: "0 0 30px #b400ff",
            }}
          />
        ))}
      </div>

      {/* MENSAJE FINAL */}
      <div className="relative z-20 text-center py-12">
        <p className="font-orbitron text-4xl text-cyan-500/70 tracking-widest">
          ESTOS SON LOS QUE MUEVEN NIGHT CITY
        </p>
      </div>
    </div>
  );
}