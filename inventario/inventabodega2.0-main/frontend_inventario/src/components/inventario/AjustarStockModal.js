// src/components/inventario/AjustarStockModal.js
import React, { useEffect, useState } from "react";
import useInventario from "../../hooks/useInventario";



export default function AjustarStockModal({ item, onClose }) {
  const { bodegasMap, inventario, actualizarCantidad, crearMovimientoAjuste } =
    useInventario();

  const [bodegaSeleccionada, setBodegaSeleccionada] = useState(null);
  const [cantidad, setCantidad] = useState(0);
  const [accion, setAccion] = useState("sumar");
  const [stockActual, setStockActual] = useState(null);
  const [registroId, setRegistroId] = useState(null);
  


  useEffect(() => {
    if (!bodegaSeleccionada) return;

    const registros = inventario.filter(
      (i) => i.producto === item.producto.id
    );

    const registro = registros.find(
      (i) => i.bodega === parseInt(bodegaSeleccionada)
    );

    setStockActual(registro?.cantidad ?? 0);
    setRegistroId(registro?.id ?? null);
  }, [bodegaSeleccionada, inventario, item.producto.id]);

  const guardar = async () => {
    if (!registroId) return;

    const nuevo = accion === "sumar"
      ? stockActual + cantidad
      : Math.max(0, stockActual - cantidad);

    const cambio = nuevo - stockActual;

    await actualizarCantidad(registroId, nuevo);

    await crearMovimientoAjuste({
      producto: item.producto.id,
      bodega: parseInt(bodegaSeleccionada),
      cambio,
      accion,
    });

    onClose();
  };

  // Lista de bodegas relevantes
  const inventarioProducto = inventario.filter(
    (i) => i.producto === item.producto.id
  );

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xl flex items-center justify-center z-50">
      <div className="bg-[#0a0a15] p-10 rounded-3xl border border-cyan-400 max-w-lg w-full">

        <h2 className="font-orbitron text-3xl text-cyan-300 text-center mb-6">
          AJUSTAR STOCK
        </h2>

        <p className="text-center text-lg mb-4 text-white">
          {item.producto.nombre}
        </p>

        <select
          className="w-full p-3 text-black rounded-xl mb-4"
          onChange={(e) => setBodegaSeleccionada(e.target.value)}
        >
          <option value="">Selecciona una bodega</option>
          {inventarioProducto.map((i) => (
            <option key={i.id} value={i.bodega}>
              {bodegasMap[i.bodega]?.nombre}
            </option>
          ))}
        </select>

        {bodegaSeleccionada && (
          <>
            <p className="text-center text-cyan-300 text-lg mb-3">
              Stock actual: <span className="font-bold">{stockActual}</span>
            </p>

            <input
              type="number"
              className="w-full p-3 text-black rounded-xl mb-4"
              placeholder="Cantidad"
              onChange={(e) => setCantidad(parseInt(e.target.value))}
            />

            <select
              className="w-full p-3 text-black rounded-xl mb-6"
              onChange={(e) => setAccion(e.target.value)}
            >
              <option value="sumar">Sumar</option>
              <option value="restar">Restar</option>
            </select>

            <button
              onClick={guardar}
              className="w-full py-3 bg-cyan-400 text-black font-bold text-xl rounded-xl mb-3"
            >
              GUARDAR
            </button>
          </>
        )}

        <button
          onClick={onClose}
          className="w-full py-3 bg-gray-700 text-white rounded-xl"
        >
          CANCELAR
        </button>
      </div>
    </div>
  );
}
