// src/hooks/useInventario.js
import { useState, useEffect } from "react";
import api from "../api/api";

export default function useInventario() {
  const [inventario, setInventario] = useState([]);
  const [productosMap, setProductosMap] = useState({});
  const [bodegasMap, setBodegasMap] = useState({});
  const [loading, setLoading] = useState(true);

  const cargarInventario = async () => {
    setLoading(true);
    try {
      const [invRes, prodRes, bodRes] = await Promise.all([
        api.get("inventario/"),
        api.get("productos/"),
        api.get("bodegas/"),
      ]);

      const prodMap = {};
      const bodMap = {};

      prodRes.data.forEach((p) => (prodMap[p.id] = p));
      bodRes.data.forEach((b) => (bodMap[b.id] = b));

      setProductosMap(prodMap);
      setBodegasMap(bodMap);
      setInventario(invRes.data);
    } finally {
      setLoading(false);
    }
  };

  const actualizarCantidad = async (inventarioId, nuevaCantidad) => {
    await api.patch(`inventario/${inventarioId}/`, { cantidad: nuevaCantidad });
    await cargarInventario();
  };

  const crearMovimientoAjuste = async ({ producto, bodega, cambio, accion }) => {
    await api.post("movimientos/", {
      tipo: "AJUSTE",
      producto,
      origen: accion === "restar" ? bodega : null,
      destino: accion === "sumar" ? bodega : null,
      cantidad: Math.abs(cambio),
    });
  };

  useEffect(() => {
    cargarInventario();
  }, []);

  return {
    inventario,
    productosMap,
    bodegasMap,
    loading,
    cargarInventario,
    actualizarCantidad,
    crearMovimientoAjuste,
  };
}
