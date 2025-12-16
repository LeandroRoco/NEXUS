// DashboardBodeguero.jsx — Panel PRO
import React from "react";
import { Link } from "react-router-dom";

export default function DashboardBodeguero() {
  return (
    <div className="p-10 bg-gradient-to-br from-gray-950 via-slate-900 to-black rounded-3xl min-h-screen">

      <h1 className="text-center font-orbitron text-5xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 tracking-[0.2em] mb-6">
        PANEL BODEGUERO
      </h1>

      <p className="text-center text-gray-400 mb-12">
        Accesos rápidos a las operaciones diarias.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">

        <Link
          to="/ajustar-stock"
          className="glass-dark border border-cyan-500/40 p-6 rounded-2xl text-center hover:scale-105 transition"
        >
          <h2 className="text-cyan-400 font-orbitron text-xl mb-2">Ajustar Stock</h2>
          <p className="text-gray-400 text-sm">Modificar existencias de un producto.</p>
        </Link>

        <Link
          to="/inventario"
          className="glass-dark border border-blue-500/40 p-6 rounded-2xl text-center hover:scale-105 transition"
        >
          <h2 className="text-blue-400 font-orbitron text-xl mb-2">
            Ver Inventario Global
          </h2>
          <p className="text-gray-400 text-sm">Consultar existencias.</p>
        </Link>

        <Link
          to="/movimientos"
          className="glass-dark border border-purple-500/40 p-6 rounded-2xl text-center hover:scale-105 transition"
        >
          <h2 className="text-purple-400 font-orbitron text-xl mb-2">
            Ver Movimientos
          </h2>
          <p className="text-gray-400 text-sm">Revisar registros recientes.</p>
        </Link>

        <Link
          to="/alertas"
          className="glass-dark border border-red-500/40 p-6 rounded-2xl text-center hover:scale-105 transition"
        >
          <h2 className="text-red-400 font-orbitron text-xl mb-2">Alertas</h2>
          <p className="text-gray-400 text-sm">
            Stock crítico o sobrestock.
          </p>
        </Link>

      </div>
    </div>
  );
}
