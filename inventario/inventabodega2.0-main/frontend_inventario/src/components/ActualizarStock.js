import React, { useEffect, useState } from "react";
import API from "../api/api";
import BodegasSelect from "./BodegasSelect";

function ActualizarStock() {
  const [productos, setProductos] = useState([]);
  const [productoId, setProductoId] = useState("");
  const [bodegaId, setBodegaId] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [accion, setAccion] = useState("sumar");

  useEffect(() => {
    API.get("productos/").then(res => setProductos(res.data));
  }, []);

  const actualizar = () => {
    API.post("actualizar_stock/", {
      producto_id: productoId,
      bodega_id: bodegaId,
      cantidad,
      accion,
    })
      .then(() => alert("Stock actualizado"))
      .catch((err) =>
        alert("Error: " + (err.response?.data?.error || "Desconocido"))
      );
  };

  return (
    <div>
      <h2>Actualizar Stock</h2>

      <select value={productoId} onChange={(e) => setProductoId(e.target.value)}>
        <option value="">Seleccione un producto</option>
        {productos.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nombre} ({p.codigo})
          </option>
        ))}
      </select>

      <BodegasSelect value={bodegaId} onChange={(e) => setBodegaId(e.target.value)} />

      <input
        type="number"
        value={cantidad}
        placeholder="Cantidad"
        onChange={(e) => setCantidad(e.target.value)}
      />

      <select value={accion} onChange={(e) => setAccion(e.target.value)}>
        <option value="sumar">Sumar</option>
        <option value="restar">Restar</option>
      </select>

      <button onClick={actualizar}>Actualizar</button>
    </div>
  );
}

export default ActualizarStock;
