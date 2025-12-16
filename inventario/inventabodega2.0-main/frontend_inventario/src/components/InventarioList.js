import React, { useEffect, useState } from "react";
import API from "../api/api";

function InventarioList() {
  const [inventario, setInventario] = useState([]);

  useEffect(() => {
    API.get("inventario/")
      .then((res) => setInventario(res.data))
      .catch(() => setInventario([]));
  }, []);

  return (
    <div>
      <h2>Inventario de Bodegas</h2>

      <table border="1" width="100%">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Bodega</th>
            <th>Cantidad</th>
          </tr>
        </thead>

        <tbody>
          {inventario.length === 0 ? (
            <tr>
              <td colSpan="3" align="center">No hay inventario aún</td>
            </tr>
          ) : (
            inventario.map((inv) => (
              <tr key={inv.id}>
                <td>{inv.producto_nombre}</td>
                <td>{inv.bodega_nombre}</td>
                <td>{inv.cantidad}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default InventarioList;
