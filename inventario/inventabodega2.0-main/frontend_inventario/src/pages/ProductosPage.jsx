// src/pages/ProductosPage.jsx → LIBRERÍA NEXUS v1.0 – ELEGANTE & PROFESIONAL
import React, { useState, useEffect } from "react";
import ProductosList from "../components/ProductosList";
import ProductosFormModal from "../components/ProductosFormModal";
import api from "../api/api";

export default function ProductosPage() {
  const [productos, setProductos] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [productoEdit, setProductoEdit] = useState(null);

  const cargarProductos = async () => {
    try {
      const res = await api.get("productos/");
      setProductos(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const abrirModal = (producto = null) => {
    setProductoEdit(producto);
    setModalOpen(true);
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 text-white">
      {/* FONDO SUTIL */}
      <div className="fixed inset-0 bg-grid-pattern opacity-5 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        {/* TÍTULO ELEGANTE */}
        <div className="text-center mb-16">
          <h1 className="font-orbitron text-6xl md:text-8xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 drop-shadow-lg">
            CATÁLOGO
          </h1>
          <p className="text-2xl md:text-3xl text-cyan-300 mt-4 tracking-wide font-light">
            Gestión de libros y productos
          </p>
        </div>

        {/* CONTADOR + BOTÓN NUEVO */}
        <div className="flex flex-col sm:flex-row gap-8 justify-center items-center mb-12">
          <div className="px-12 py-5 bg-gradient-to-r from-purple-600/80 to-pink-600/80 rounded-full border-2 border-purple-400 shadow-lg shadow-purple-500/50">
            <span className="font-orbitron text-2xl md:text-3xl text-white tracking-wider">
              {productos.length} ÍTEMS REGISTRADOS
            </span>
          </div>

          <button
            onClick={() => abrirModal()}
            className="px-12 py-6 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 rounded-full border-4 border-cyan-300 font-orbitron text-3xl text-white tracking-widest shadow-xl shadow-cyan-500/60 transform hover:scale-105 transition-all duration-300"
          >
            + NUEVO ÍTEM
          </button>
        </div>

        {/* LISTA DE PRODUCTOS */}
        <div className="bg-black/40 backdrop-blur-xl rounded-3xl border border-purple-500/50 shadow-2xl overflow-hidden">
          <ProductosList
            productos={productos}
            onEdit={abrirModal}
            onRefresh={cargarProductos}
          />
        </div>
      </div>

      {/* MODAL */}
      {modalOpen && (
        <ProductosFormModal
          producto={productoEdit}
          onClose={() => {
            setModalOpen(false);
            setProductoEdit(null);
            cargarProductos();
          }}
        />
      )}
    </div>
  );
}