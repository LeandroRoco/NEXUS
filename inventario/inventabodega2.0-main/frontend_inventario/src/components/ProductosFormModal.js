// ===============================
// ProductosFormModal.jsx — VERSIÓN CORREGIDA
// SISTEMA NEXUS LIBRERÍA
// ===============================

import React, { useState, useEffect } from "react";
import api from "../api/api";

export default function ProductosFormModal({ producto, onClose }) {
  const [form, setForm] = useState({
    nombre: "",
    precio: 0,
    umbral_min: 5,
    umbral_max: 100,
    stock_actual: 0,
    stock_nuevo: "",
    cantidad_inicial: "",
  });

  const [bodegas, setBodegas] = useState([]);
  const [stockBodegas, setStockBodegas] = useState([]);
  const [bodegaSeleccionada, setBodegaSeleccionada] = useState("");
  const [loading, setLoading] = useState(false);

  // ============================================
  // Cargar bodegas
  // ============================================
  useEffect(() => {
    api
      .get("bodegas/")
      .then((res) => setBodegas(res.data))
      .catch((err) => {
        console.error("Error cargando bodegas:", err);
        alert("⚠️ No se pudieron cargar las bodegas. Recargue la página.");
      });
  }, []);

  // ============================================
  // Cargar datos cuando es edición
  // ============================================
  useEffect(() => {
    if (!producto) return;

    setForm((prev) => ({
      ...prev,
      nombre: producto.nombre,
      precio: Number(producto.precio),
      umbral_min: Number(producto.umbral_min),
      umbral_max: Number(producto.umbral_max),
    }));

    // Cargar stock actual
    api
      .get(`producto/${producto.id}/stock/`)
      .then((res) => {
        setForm((prev) => ({
          ...prev,
          stock_actual: res.data.stock_total || 0,
        }));

        setStockBodegas(res.data.bodegas || []);

        // Seleccionar la primera bodega con stock
        if (res.data.bodegas && res.data.bodegas.length > 0) {
          setBodegaSeleccionada(res.data.bodegas[0].bodega_id);
        }
      })
      .catch((err) => {
        console.error("Error cargando stock:", err);
        alert("⚠️ No se pudo cargar el stock actual del producto.");
        setForm((prev) => ({ ...prev, stock_actual: 0 }));
        setStockBodegas([]);
      });
  }, [producto]);

  // ============================================
  // Validar número positivo
  // ============================================
  const validarNumeroPositivo = (valor) => {
    const num = Number(valor);
    return isNaN(num) || num < 0 ? 0 : num;
  };

  // ============================================
  // Mostrar error mejorado
  // ============================================
  const mostrarError = (errorData) => {
    let titulo = "❌ ERROR AL GUARDAR";
    let mensaje = "";

    if (errorData.error) {
      titulo = `❌ ${errorData.error}`;
      mensaje = errorData.detalle || errorData.error;
    } else if (typeof errorData === "object") {
      // Múltiples errores de validación
      const errores = Object.entries(errorData)
        .map(([campo, error]) => {
          const errorMsg = Array.isArray(error) ? error.join(", ") : error;
          return `• ${campo.toUpperCase()}: ${errorMsg}`;
        })
        .join("\n");
      mensaje = errores;
    } else if (typeof errorData === "string") {
      mensaje = errorData;
    } else {
      mensaje = "Ha ocurrido un error inesperado. Intente nuevamente.";
    }

    alert(`${titulo}\n\n${mensaje}`);
  };

  // ============================================
  // GUARDAR PRODUCTO
  // ============================================
  const guardarProducto = async () => {
    // Evitar doble clic
    if (loading) return;

    try {
      setLoading(true);

      // =============================
      // VALIDACIONES FRONTEND
      // =============================
      if (!form.nombre.trim()) {
        alert(
          "⚠️ NOMBRE REQUERIDO\n\nDebe ingresar un nombre para el producto."
        );
        return;
      }

      if (form.precio < 0) {
        alert(
          `⚠️ PRECIO INVÁLIDO\n\nEl precio no puede ser negativo.\nIngresó: $${form.precio}`
        );
        return;
      }

      if (form.umbral_min < 0) {
        alert(
          `⚠️ CANTIDAD MÍNIMA INVÁLIDA\n\nLa cantidad mínima no puede ser negativa.\nIngresó: ${form.umbral_min}`
        );
        return;
      }

      if (form.umbral_max < 0) {
        alert(
          `⚠️ CANTIDAD MÁXIMA INVÁLIDA\n\nLa cantidad máxima no puede ser negativa.\nIngresó: ${form.umbral_max}`
        );
        return;
      }

      if (form.umbral_min > form.umbral_max) {
        alert(
          `⚠️ UMBRALES INCORRECTOS\n\nLa cantidad mínima (${form.umbral_min}) no puede ser mayor a la máxima (${form.umbral_max}).`
        );
        return;
      }

      // Preparar datos base (SIN CÓDIGO - se genera en backend)
      let dataEnviar = {
        nombre: form.nombre.trim(),
        precio: Number(form.precio),
        umbral_min: Number(form.umbral_min),
        umbral_max: Number(form.umbral_max),
      };

      let productoId = producto?.id;

      // ====================================
      // 1️⃣ CREAR PRODUCTO
      // ====================================
      if (!producto) {
        // Validaciones para creación
        if (!bodegaSeleccionada) {
          alert(
            "⚠️ BODEGA REQUERIDA\n\nDebe seleccionar una bodega inicial para el producto."
          );
          return;
        }

        if (form.cantidad_inicial === "") {
          alert(
            "⚠️ CANTIDAD INICIAL REQUERIDA\n\nDebe ingresar la cantidad inicial del producto.\n(Puede ser 0 si aún no tiene stock)"
          );
          return;
        }

        const cantidadNum = Number(form.cantidad_inicial);
        if (cantidadNum < 0) {
          alert(
            `⚠️ CANTIDAD INVÁLIDA\n\nLa cantidad inicial no puede ser negativa.\nIngresó: ${cantidadNum}`
          );
          return;
        }

        dataEnviar.bodega_inicial = Number(bodegaSeleccionada);
        dataEnviar.cantidad_inicial = cantidadNum;

        console.log("📦 Creando producto:", dataEnviar);

        const res = await api.post("productos/crear/", dataEnviar);
        productoId = res.data.id;

        console.log("✅ Producto creado:", res.data);

        alert(
          `✅ PRODUCTO CREADO EXITOSAMENTE\n\n` +
            `Nombre: ${res.data.nombre}\n` +
            `Cantidad inicial: ${cantidadNum} unidades`
        );

        onClose();
        return;
      }

      // ====================================
      // 2️⃣ EDITAR PRODUCTO
      // ====================================
      console.log("🔄 Actualizando producto:", dataEnviar);
      await api.patch(`productos/${productoId}/`, dataEnviar);
      console.log("✅ Producto actualizado");

      // ====================================
      // 3️⃣ AJUSTAR STOCK (solo si hay cambio)
      // ====================================
      let stockAjustado = false;
      if (form.stock_nuevo !== "" && !isNaN(Number(form.stock_nuevo))) {
        const nuevoStock = Number(form.stock_nuevo);

        if (nuevoStock < 0) {
          alert(
            `⚠️ STOCK INVÁLIDO\n\nEl stock no puede ser negativo.\nIngresó: ${nuevoStock}`
          );
          return;
        }

        if (!bodegaSeleccionada) {
          alert(
            "⚠️ BODEGA REQUERIDA\n\nDebe seleccionar una bodega para ajustar el stock."
          );
          return;
        }

        // Encontrar stock actual de la bodega seleccionada
        const stockActualBodega =
          stockBodegas.find(
            (b) => b.bodega_id === Number(bodegaSeleccionada)
          )?.cantidad || 0;

        // Solo ajustar si hay diferencia
        if (nuevoStock !== stockActualBodega) {
          console.log("🔧 Ajustando stock:", {
            producto_id: productoId,
            nuevo_stock: nuevoStock,
            bodega_id: Number(bodegaSeleccionada),
          });

          const resAjuste = await api.post("ajustar-stock/", {
            producto_id: productoId,
            nuevo_stock: nuevoStock,
            bodega_id: Number(bodegaSeleccionada),
          });

          console.log("✅ Stock ajustado:", resAjuste.data);
          stockAjustado = true;
        }
      }

      // Mensaje de éxito personalizado
      if (stockAjustado) {
        alert(
          `✅ PRODUCTO Y STOCK ACTUALIZADOS\n\n` +
            `El producto "${form.nombre}" ha sido actualizado correctamente, ` +
            `incluyendo el ajuste de stock en la bodega seleccionada.`
        );
      } else {
        alert(
          `✅ PRODUCTO ACTUALIZADO\n\n` +
            `El producto "${form.nombre}" ha sido actualizado correctamente.`
        );
      }

      onClose();
    } catch (err) {
      console.error("❌ ERROR AL GUARDAR PRODUCTO:", err);
      console.error("Response:", err.response);

      if (err.response?.data) {
        mostrarError(err.response.data);
      } else if (err.message) {
        alert(`❌ ERROR DE CONEXIÓN\n\n${err.message}\n\nVerifique su conexión a internet e intente nuevamente.`);
      } else {
        alert(
          "❌ ERROR INESPERADO\n\nHa ocurrido un error desconocido. Por favor, contacte al administrador del sistema."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/70">
      <div className="relative w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-br from-gray-900 via-purple-900/30 to-gray-900 rounded-3xl border border-purple-500/60 shadow-2xl p-10">
          <h2 className="text-center font-orbitron text-5xl md:text-6xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-12">
            {producto ? "EDITAR ÍTEM" : "CREAR NUEVO ÍTEM"}
          </h2>

          <div className="space-y-10">
            {/* NOMBRE */}
            <div>
              <label className="block text-cyan-400 font-orbitron text-xl tracking-wider mb-2">
                NOMBRE DEL LIBRO *
              </label>
              <input
                type="text"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                disabled={loading}
                className="w-full px-8 py-6 bg-black/80 border-2 border-cyan-500 rounded-2xl text-cyan-300 text-2xl font-orbitron tracking-wider disabled:opacity-50"
                placeholder="Ingrese el nombre del libro..."
              />
            </div>

            {/* PRECIO */}
            <div>
              <label className="block text-yellow-400 font-orbitron text-xl tracking-wider mb-2">
                PRECIO *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.precio}
                onChange={(e) =>
                  setForm({
                    ...form,
                    precio: validarNumeroPositivo(e.target.value),
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === "-" || e.key === "e" || e.key === "E") {
                    e.preventDefault();
                  }
                }}
                disabled={loading}
                className="w-full px-8 py-6 bg-black/80 border-2 border-yellow-500 rounded-2xl text-yellow-300 text-2xl font-orbitron tracking-wider disabled:opacity-50"
                placeholder="0.00"
              />
            </div>

            {/* BODEGA */}
            <div>
              <label className="block text-blue-400 font-orbitron text-xl tracking-wider mb-2">
                {producto
                  ? "BODEGA PARA AJUSTE DE STOCK"
                  : "BODEGA INICIAL *"}
              </label>
              <select
                value={bodegaSeleccionada}
                onChange={(e) => setBodegaSeleccionada(e.target.value)}
                disabled={loading}
                className="w-full px-8 py-6 bg-black/80 border-2 border-blue-500 rounded-2xl text-blue-300 text-2xl font-orbitron tracking-wider disabled:opacity-50"
              >
                <option value="">Seleccione una bodega...</option>
                {bodegas.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nombre}
                  </option>
                ))}
              </select>
              {!producto && (
                <p className="text-gray-400 text-sm mt-2">
                  * Bodega donde se registrará el stock inicial del producto
                </p>
              )}
            </div>

            {/* UMBRALES */}
            <div className="grid grid-cols-2 gap-8">
              <div>
                <label className="block text-green-400 font-orbitron text-xl tracking-wider mb-2">
                  CANTIDAD MÍNIMA *
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.umbral_min}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      umbral_min: validarNumeroPositivo(e.target.value),
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "-" || e.key === "e" || e.key === "E") {
                      e.preventDefault();
                    }
                  }}
                  disabled={loading}
                  className="w-full px-8 py-6 bg-black/80 border-2 border-green-500 rounded-2xl text-green-300 text-2xl font-orbitron tracking-wider text-center disabled:opacity-50"
                />
                <p className="text-gray-400 text-xs mt-1 text-center">
                  Stock mínimo antes de alerta
                </p>
              </div>

              <div>
                <label className="block text-red-400 font-orbitron text-xl tracking-wider mb-2">
                  CANTIDAD MÁXIMA *
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.umbral_max}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      umbral_max: validarNumeroPositivo(e.target.value),
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "-" || e.key === "e" || e.key === "E") {
                      e.preventDefault();
                    }
                  }}
                  disabled={loading}
                  className="w-full px-8 py-6 bg-black/80 border-2 border-red-500 rounded-2xl text-red-300 text-2xl font-orbitron tracking-wider text-center disabled:opacity-50"
                />
                <p className="text-gray-400 text-xs mt-1 text-center">
                  Stock máximo recomendado
                </p>
              </div>
            </div>

            {/* CANTIDAD INICIAL (solo creación) */}
            {!producto && (
              <div>
                <label className="block text-cyan-400 font-orbitron text-xl tracking-wider mb-2">
                  CANTIDAD INICIAL *
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.cantidad_inicial}
                  onChange={(e) => {
                    const valor = e.target.value;
                    setForm({
                      ...form,
                      cantidad_inicial:
                        valor === "" ? "" : validarNumeroPositivo(valor),
                    });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "-" || e.key === "e" || e.key === "E") {
                      e.preventDefault();
                    }
                  }}
                  disabled={loading}
                  className="w-full px-8 py-6 bg-black/80 border-2 border-cyan-500 rounded-2xl text-cyan-300 text-2xl font-orbitron tracking-wider disabled:opacity-50"
                  placeholder="Ingrese cantidad inicial (puede ser 0)..."
                />
                <p className="text-gray-400 text-sm mt-2">
                  * Cantidad de unidades con la que iniciará este producto. El código ISBN se generará automáticamente.
                </p>
              </div>
            )}

            {/* AJUSTE DE STOCK (solo edición) */}
            {producto && (
              <div className="mt-10 p-6 bg-black/40 border border-cyan-400 rounded-2xl">
                <h3 className="text-cyan-400 font-orbitron text-2xl mb-4">
                  📊 STOCK ACTUAL
                </h3>

                <div className="mb-6">
                  <p className="text-cyan-200 text-xl mb-4">
                    Total en sistema:{" "}
                    <span className="font-bold text-3xl text-cyan-100">
                      {form.stock_actual}
                    </span>{" "}
                    unidades
                  </p>

                  {stockBodegas.length > 0 && (
                    <div>
                      <p className="text-gray-400 text-lg mb-2">
                        Distribución por bodega:
                      </p>
                      <ul className="space-y-2 pl-4">
                        {stockBodegas.map((b) => (
                          <li
                            key={b.bodega_id}
                            className="flex justify-between text-gray-300"
                          >
                            <span className="text-cyan-300 font-semibold">
                              📦 {b.bodega_nombre}:
                            </span>
                            <span className="font-bold">{b.cantidad} unid.</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="border-t border-cyan-600 pt-4">
                  <label className="block text-cyan-300 font-orbitron text-xl tracking-wider mb-2">
                    AJUSTAR STOCK EN BODEGA SELECCIONADA
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={form.stock_nuevo}
                    onChange={(e) => {
                      const valor = e.target.value;
                      if (valor === "") {
                        setForm({ ...form, stock_nuevo: "" });
                      } else {
                        const num = validarNumeroPositivo(valor);
                        setForm({ ...form, stock_nuevo: num });
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e" || e.key === "E") {
                        e.preventDefault();
                      }
                    }}
                    disabled={loading}
                    placeholder="Ingrese el nuevo stock para esta bodega..."
                    className="w-full px-8 py-6 bg-black/80 border-2 border-cyan-500 rounded-2xl text-cyan-300 text-2xl font-orbitron tracking-wider disabled:opacity-50"
                  />

                  <p className="text-gray-400 text-sm mt-2">
                    💡 Deje vacío si no desea modificar el stock actual
                  </p>
                </div>
              </div>
            )}

            {/* BOTONES */}
            <div className="flex gap-6 pt-8">
              <button
                onClick={guardarProducto}
                disabled={loading}
                className="flex-1 py-6 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 rounded-2xl text-3xl text-white font-orbitron tracking-widest transition-all duration-300 shadow-lg shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "GUARDANDO..." : "GUARDAR"}
              </button>

              <button
                onClick={onClose}
                disabled={loading}
                className="flex-1 py-6 bg-gray-700 hover:bg-gray-600 rounded-2xl text-3xl text-gray-300 font-orbitron tracking-widest transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                CANCELAR
              </button>
            </div>

            {/* Nota de campos requeridos */}
            <p className="text-center text-gray-500 text-sm">
              * Campos obligatorios
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}