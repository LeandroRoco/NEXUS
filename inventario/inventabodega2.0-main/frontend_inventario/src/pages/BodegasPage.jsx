// Dashboard Admin PRO — Nexus Inventory v10.0 (CRUD COMPLETO DE BODEGAS + REDIRECCIÓN)
import React, { useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import ModalAgregarBodega from "../components/ModalAgregarBodega";
import ModalEditarBodega from "../components/ModalEditarBodega";
import ModalEliminarBodega from "../components/ModalEliminarBodega";

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [productos, setProductos] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [inventario, setInventario] = useState([]);
  const [bodegas, setBodegas] = useState([]);

  const [mostrarAgregar, setMostrarAgregar] = useState(false);
  const [editarBodega, setEditarBodega] = useState(null);
  const [eliminarBodega, setEliminarBodega] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [prodRes, movRes, invRes, bodRes] = await Promise.all([
        api.get("productos/"),
        api.get("movimientos/"),
        api.get("inventario/"),
        api.get("bodegas/"),
      ]);

      setProductos(prodRes.data);
      setMovimientos(movRes.data);
      setInventario(invRes.data);
      setBodegas(bodRes.data);
    } catch (err) {
      console.error("Error cargando Dashboard:", err);
    }

    setLoading(false);
  };

  if (loading)
    return (
      <div className="text-center text-cyan-400 p-20 text-4xl animate-pulse">
        CARGANDO PANEL ADMIN...
      </div>
    );

  if (user?.rol !== "ADMIN")
    return (
      <div className="text-center text-red-400 p-20 text-3xl">
        ACCESO SOLO PARA ADMINISTRADORES ⚠
      </div>
    );

  const totalStock = inventario.reduce((acc, i) => acc + i.cantidad, 0);

  const stockPorBodega = bodegas.map((b) => {
    const stock = inventario
      .filter((i) => i.bodega === b.id)
      .reduce((sum, i) => sum + i.cantidad, 0);

    return { ...b, stock };
  });

  return (
    <div className="p-10 min-h-screen text-white">

      {/* TITULO */}
      <h1 className="text-5xl font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-10">
        DASHBOARD ADMIN
      </h1>

      {/* CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
        <Card color="cyan" title="Productos Totales" value={productos.length} />
        <Card color="purple" title="Movimientos Totales" value={movimientos.length} />
        <Card color="emerald" title="Stock Total" value={totalStock} />
        <Card color="pink" title="Bodegas Registradas" value={bodegas.length} />
      </div>

      {/* PANEL BODEGAS */}
      <div className="mt-14 bg-slate-900/40 border border-purple-500/40 p-10 rounded-3xl backdrop-blur-xl">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-10 gap-4">
          <h2 className="text-3xl font-orbitron text-purple-300 flex items-center gap-3">
            🏢 BODEGAS DEL SISTEMA
          </h2>

          <button
            onClick={() => setMostrarAgregar(true)}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 
            rounded-xl text-black font-orbitron tracking-widest shadow-lg hover:scale-105 transition-all"
          >
            + AGREGAR BODEGA
          </button>
        </div>

        {/* LISTADO */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-12">
          {stockPorBodega.map((b) => (
            <div key={b.id} className="p-6 bg-black/40 rounded-2xl border border-purple-500/30 shadow-lg">

              {/* NOMBRE */}
              <h3 className="text-2xl text-cyan-300 font-orbitron">{b.nombre}</h3>

              <p className="mt-2 text-gray-400">📍 {b.direccion || "Sin dirección"}</p>

              <p className="mt-4 text-xl text-emerald-300 font-orbitron">
                Stock total: <span className="text-3xl">{b.stock}</span>
              </p>

              {/* BOTÓN VER INVENTARIO */}
              <button
                className="mt-5 w-full py-3 bg-gradient-to-r from-cyan-500 to-purple-500 
                rounded-xl text-black font-orbitron tracking-widest hover:scale-105 transition"
                onClick={() => navigate(`/inventario-bodega/${b.id}`)}
              >
                VER INVENTARIO
              </button>

              {/* BOTONES DE ACCIÓN */}
              <div className="flex justify-end gap-3 mt-4">

                {/* Editar */}
                <button
                  className="px-3 py-2 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg"
                  onClick={() => setEditarBodega(b)}
                >
                  ✏️
                </button>

                {/* Eliminar */}
                <button
                  className="px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-white"
                  onClick={() => setEliminarBodega(b)}
                >
                  🗑️
                </button>

              </div>

            </div>
          ))}
        </div>
      </div>

      {/* MODALES */}
      <ModalAgregarBodega
        visible={mostrarAgregar}
        onClose={() => setMostrarAgregar(false)}
        onAdded={cargarDatos}
      />

      <ModalEditarBodega
        visible={!!editarBodega}
        bodega={editarBodega}
        onClose={() => setEditarBodega(null)}
        onUpdated={cargarDatos}
      />

      <ModalEliminarBodega
        visible={!!eliminarBodega}
        bodega={eliminarBodega}
        inventario={inventario}   
        onClose={() => setEliminarBodega(null)}
        onDeleted={cargarDatos}
      />


    </div>
  );
}

/* CARD COMPONENTE */
function Card({ color, title, value }) {
  const border = {
    cyan: "border-cyan-400 text-cyan-300",
    purple: "border-purple-400 text-purple-300",
    emerald: "border-emerald-400 text-emerald-300",
    pink: "border-pink-400 text-pink-300",
  }[color];

  return (
    <div className={`p-10 rounded-3xl border-2 ${border} bg-[#0a0f1f]/60 backdrop-blur-xl shadow-xl`}>
      <p className="text-2xl mb-4">{title}</p>
      <h2 className="text-6xl font-bold">{value}</h2>
    </div>
  );
}
