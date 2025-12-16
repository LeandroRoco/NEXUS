// src/pages/AjustarStockPage.jsx — AJUSTE DE STOCK MEJORADO
import React, { useEffect, useState } from "react";
import { Package, AlertCircle, CheckCircle, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import api from "../api/api";

export default function AjustarStockPage() {
  const [productos, setProductos] = useState([]);
  const [bodegas, setBodegas] = useState([]);
  const [productoId, setProductoId] = useState("");
  const [bodegaId, setBodegaId] = useState("");
  const [stockActual, setStockActual] = useState(0);
  const [nuevoStock, setNuevoStock] = useState("");
  const [busquedaProducto, setBusquedaProducto] = useState("");
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
  const [cargandoStock, setCargandoStock] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [historialAjustes, setHistorialAjustes] = useState([]);

  // Cargar productos y bodegas
  useEffect(() => {
    const cargar = async () => {
      try {
        const [pRes, bRes] = await Promise.all([
          api.get("productos/"),
          api.get("bodegas/"),
        ]);
        setProductos(pRes.data || []);
        setBodegas(bRes.data || []);
      } catch (e) {
        console.error("Error cargando datos:", e);
        mostrarMensaje("error", "Error al cargar los datos iniciales");
      }
    };
    cargar();
  }, []);

  // Cargar stock actual cuando se selecciona producto y bodega
  useEffect(() => {
    const cargarStock = async () => {
      if (!productoId || !bodegaId) {
        setStockActual(0);
        return;
      }
      setCargandoStock(true);
      try {
        const res = await api.get(`stock/${productoId}/${bodegaId}/`);
        setStockActual(res.data.cantidad ?? 0);
      } catch (error) {
        console.error("Error cargando stock:", error);
        setStockActual(0);
      } finally {
        setCargandoStock(false);
      }
    };

    cargarStock();
  }, [productoId, bodegaId]);

  const mostrarMensaje = (tipo, texto) => {
    setMensaje({ tipo, texto });
    setTimeout(() => setMensaje({ tipo: "", texto: "" }), 5000);
  };

  const handleAjustar = async () => {
    setMensaje({ tipo: "", texto: "" });

    // Validaciones
    if (!productoId || !bodegaId) {
      mostrarMensaje("error", "⚠️ Debe seleccionar un producto y una bodega");
      return;
    }

    if (nuevoStock === "" || nuevoStock === null) {
      mostrarMensaje("error", "⚠️ Debe ingresar el nuevo valor de stock");
      return;
    }

    const valorNum = parseInt(nuevoStock, 10);
    if (isNaN(valorNum)) {
      mostrarMensaje("error", "⚠️ Debe ingresar un valor numérico válido");
      return;
    }

    if (valorNum < 0) {
      mostrarMensaje("error", "⚠️ El stock no puede ser negativo");
      return;
    }

    if (valorNum === stockActual) {
      mostrarMensaje("warning", "ℹ️ El nuevo stock es igual al actual. No hay cambios que aplicar.");
      return;
    }

    setCargando(true);

    try {
      const res = await api.post("ajustar-stock/", {
        producto_id: productoId,
        bodega_id: bodegaId,
        nuevo_stock: valorNum,
      });

      // Agregar al historial
      const productoNombre = productos.find(p => p.id === parseInt(productoId))?.nombre || "Producto";
      const bodegaNombre = bodegas.find(b => b.id === parseInt(bodegaId))?.nombre || "Bodega";
      const diferencia = valorNum - stockActual;
      
      setHistorialAjustes(prev => [{
        id: Date.now(),
        producto: productoNombre,
        bodega: bodegaNombre,
        anterior: stockActual,
        nuevo: valorNum,
        diferencia: diferencia,
        fecha: new Date().toLocaleString('es-CL')
      }, ...prev.slice(0, 4)]);

      setStockActual(valorNum);
      setNuevoStock("");
      mostrarMensaje("success", `✅ ${res.data.mensaje || "Stock ajustado correctamente"}`);
    } catch (error) {
      console.error("Error ajustando stock:", error);
      const errorMsg = error.response?.data?.detalle || error.response?.data?.error || "Error al ajustar stock";
      mostrarMensaje("error", `❌ ${errorMsg}`);
    } finally {
      setCargando(false);
    }
  };

  const handleQuickAdjust = (cantidad) => {
    const nuevoValor = stockActual + cantidad;
    if (nuevoValor >= 0) {
      setNuevoStock(nuevoValor.toString());
    }
  };

  const productosFiltrados = productos.filter(p => 
    p.nombre.toLowerCase().includes(busquedaProducto.toLowerCase()) ||
    (p.codigo && p.codigo.toLowerCase().includes(busquedaProducto.toLowerCase()))
  );

  const productoSeleccionado = productos.find(p => p.id === parseInt(productoId));
  const bodegaSeleccionada = bodegas.find(b => b.id === parseInt(bodegaId));
  const diferencia = nuevoStock ? parseInt(nuevoStock, 10) - stockActual : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900/20 to-slate-950 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-orbitron text-5xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 tracking-wider mb-4 animate-pulse">
            AJUSTE DE STOCK
          </h1>
          <p className="text-gray-400 text-lg">
            Modifica las existencias de productos en bodegas
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Panel principal de ajuste */}
          <div className="lg:col-span-2">
            <div className="bg-slate-900/50 backdrop-blur-xl border border-cyan-500/30 rounded-3xl p-8 shadow-2xl">
              <div className="space-y-6">
                {/* Búsqueda y selección de producto */}
                <div>
                  <label className="block text-cyan-400 font-orbitron text-sm tracking-wider mb-3">
                    🔍 BUSCAR PRODUCTO
                  </label>
                  <input
                    type="text"
                    placeholder="Buscar por nombre o código..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all mb-3"
                    value={busquedaProducto}
                    onChange={(e) => setBusquedaProducto(e.target.value)}
                  />
                  <select
                    className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-cyan-500/40 text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 font-orbitron"
                    value={productoId}
                    onChange={(e) => {
                      setProductoId(e.target.value);
                      setNuevoStock("");
                    }}
                  >
                    <option value="">Seleccione un producto...</option>
                    {productosFiltrados.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} {p.codigo ? `(${p.codigo})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Selección de bodega */}
                <div>
                  <label className="block text-purple-400 font-orbitron text-sm tracking-wider mb-3">
                    📦 BODEGA
                  </label>
                  <select
                    className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-purple-500/40 text-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-400 font-orbitron"
                    value={bodegaId}
                    onChange={(e) => {
                      setBodegaId(e.target.value);
                      setNuevoStock("");
                    }}
                  >
                    <option value="">Seleccione una bodega...</option>
                    {bodegas.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Stock actual */}
                {productoId && bodegaId && (
                  <>
                    <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-600">
                      {cargandoStock ? (
                        <div className="flex items-center gap-3 text-cyan-300">
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          <span>Cargando stock actual...</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-400 text-sm mb-1">Stock actual en esta bodega</p>
                            <p className="font-orbitron text-4xl text-cyan-300 font-bold">
                              {stockActual}
                            </p>
                          </div>
                          <Package className="w-16 h-16 text-cyan-500/30" />
                        </div>
                      )}
                    </div>

                    {/* Botones rápidos */}
                    <div>
                      <label className="block text-yellow-400 font-orbitron text-sm tracking-wider mb-3">
                        ⚡ AJUSTE RÁPIDO
                      </label>
                      <div className="grid grid-cols-5 gap-2">
                        <button
                          onClick={() => handleQuickAdjust(-10)}
                          className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 rounded-lg font-orbitron text-sm transition-all"
                        >
                          -10
                        </button>
                        <button
                          onClick={() => handleQuickAdjust(-5)}
                          className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 rounded-lg font-orbitron text-sm transition-all"
                        >
                          -5
                        </button>
                        <button
                          onClick={() => handleQuickAdjust(-1)}
                          className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 rounded-lg font-orbitron text-sm transition-all"
                        >
                          -1
                        </button>
                        <button
                          onClick={() => handleQuickAdjust(1)}
                          className="px-3 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 text-green-300 rounded-lg font-orbitron text-sm transition-all"
                        >
                          +1
                        </button>
                        <button
                          onClick={() => handleQuickAdjust(5)}
                          className="px-3 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 text-green-300 rounded-lg font-orbitron text-sm transition-all"
                        >
                          +5
                        </button>
                      </div>
                      <button
                        onClick={() => handleQuickAdjust(10)}
                        className="w-full mt-2 px-3 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 text-green-300 rounded-lg font-orbitron text-sm transition-all"
                      >
                        +10
                      </button>
                    </div>

                    {/* Nuevo stock */}
                    <div>
                      <label className="block text-pink-400 font-orbitron text-sm tracking-wider mb-3">
                        🎯 NUEVO STOCK
                      </label>
                      <input
                        type="number"
                        className="w-full px-4 py-4 rounded-xl bg-slate-800/80 border-2 border-pink-500/40 text-pink-100 text-2xl font-orbitron text-center focus:outline-none focus:ring-2 focus:ring-pink-400"
                        value={nuevoStock}
                        onChange={(e) => setNuevoStock(e.target.value)}
                        min="0"
                        placeholder="Ingrese el nuevo valor..."
                      />
                      
                      {nuevoStock && !isNaN(parseInt(nuevoStock)) && (
                        <div className={`mt-3 p-3 rounded-lg flex items-center gap-2 ${
                          diferencia > 0 ? 'bg-green-500/10 border border-green-500/30' : 
                          diferencia < 0 ? 'bg-red-500/10 border border-red-500/30' : 
                          'bg-gray-500/10 border border-gray-500/30'
                        }`}>
                          {diferencia > 0 ? (
                            <>
                              <TrendingUp className="w-5 h-5 text-green-400" />
                              <span className="text-green-300 font-orbitron">
                                +{diferencia} unidades (Incremento)
                              </span>
                            </>
                          ) : diferencia < 0 ? (
                            <>
                              <TrendingDown className="w-5 h-5 text-red-400" />
                              <span className="text-red-300 font-orbitron">
                                {diferencia} unidades (Reducción)
                              </span>
                            </>
                          ) : (
                            <span className="text-gray-400 font-orbitron">
                              Sin cambios
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Botón de ajuste */}
                    <button
                      onClick={handleAjustar}
                      disabled={cargando || !nuevoStock}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white font-orbitron text-lg tracking-wider shadow-lg hover:shadow-cyan-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      {cargando ? (
                        <span className="flex items-center justify-center gap-2">
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          PROCESANDO...
                        </span>
                      ) : (
                        "🚀 AJUSTAR STOCK AHORA"
                      )}
                    </button>
                  </>
                )}

                {/* Mensaje de estado */}
                {mensaje.texto && (
                  <div className={`p-4 rounded-xl flex items-start gap-3 animate-fade-in ${
                    mensaje.tipo === "success" ? "bg-green-500/20 border border-green-500/40" :
                    mensaje.tipo === "warning" ? "bg-yellow-500/20 border border-yellow-500/40" :
                    "bg-red-500/20 border border-red-500/40"
                  }`}>
                    {mensaje.tipo === "success" ? (
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    )}
                    <p className={`text-sm ${
                      mensaje.tipo === "success" ? "text-green-300" :
                      mensaje.tipo === "warning" ? "text-yellow-300" :
                      "text-red-300"
                    }`}>
                      {mensaje.texto}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Panel lateral - Info y historial */}
          <div className="space-y-6">
            {/* Información del ajuste */}
            {productoSeleccionado && bodegaSeleccionada && (
              <div className="bg-slate-900/50 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-6">
                <h3 className="text-purple-400 font-orbitron text-lg mb-4">📋 RESUMEN</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs">Producto</p>
                    <p className="text-cyan-300 font-semibold">{productoSeleccionado.nombre}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Código</p>
                    <p className="text-purple-300 font-mono">{productoSeleccionado.codigo || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Bodega</p>
                    <p className="text-pink-300">{bodegaSeleccionada.nombre}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Historial de ajustes */}
            {historialAjustes.length > 0 && (
              <div className="bg-slate-900/50 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-6">
                <h3 className="text-cyan-400 font-orbitron text-lg mb-4">📊 HISTORIAL</h3>
                <div className="space-y-3">
                  {historialAjustes.map((ajuste) => (
                    <div key={ajuste.id} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                      <p className="text-white text-sm font-semibold">{ajuste.producto}</p>
                      <p className="text-gray-400 text-xs mb-2">{ajuste.bodega}</p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">{ajuste.anterior} → {ajuste.nuevo}</span>
                        <span className={`font-orbitron ${ajuste.diferencia > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {ajuste.diferencia > 0 ? '+' : ''}{ajuste.diferencia}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}