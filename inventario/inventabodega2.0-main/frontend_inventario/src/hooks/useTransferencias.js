// src/hooks/useTransferencias.js
import { useState } from "react";
import api from "../api/api";

export default function useTransferencias() {
  const [productos, setProductos] = useState({});
  const [bodegas, setBodegas] = useState([]);
  const [inventario, setInventario] = useState([]);

  // =====================
  // CARGAR TODA LA DATA
  // =====================
  const cargarDatos = async () => {
    try {
      const [prodRes, bodRes, invRes] = await Promise.all([
        api.get("productos/"),
        api.get("bodegas/"),
        api.get("inventario/"),
      ]);

      const pMap = {};
      prodRes.data.forEach((p) => (pMap[p.id] = p));
      setProductos(pMap);

      setBodegas(bodRes.data);
      setInventario(invRes.data);
    } catch (e) {
      console.error("Error cargando datos:", e);
    }
  };

  // =====================
  // FILTRAR STOCK DE BODEGA ORIGEN
  // =====================
  const inventarioFiltrado = (bodegaId) => {
    if (!bodegaId) return [];
    return inventario.filter((i) => i.bodega === parseInt(bodegaId));
  };

  // =====================
  // REALIZAR TRANSFERENCIA
  // =====================
  const transferirStock = async (data) => {
    try {
      const res = await api.post("transferencias/", data);
      return true;
    } catch (e) {
      console.error(e);
      alert("Error realizando la transferencia.");
      return false;
    }
  };

  return {
    productos,
    bodegas,
    inventario,
    inventarioFiltrado,
    cargarDatos,
    transferirStock,
  };
}
