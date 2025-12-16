import React, { useEffect, useState } from "react";
import API from "../api/api";

function ReportesList() {
  const [data, setData] = useState({ movimientos: [], ajustes_stock: [] });

  useEffect(() => {
    API.get("reportes/")
      .then((res) => setData(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div style={{ marginTop: "40px" }}>
      <h2>Informe de Movimientos</h2>

      <h3>Movimientos entre Bodegas</h3>
      <table border="1" cellPadding="6" style={{ width: "100%", marginBottom: "30px" }}>
        <thead>
          <tr>
            <th>Producto</th>
            <th>Origen</th>
            <th>Destino</th>
            <th>Cantidad</th>
            <th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          {data.movimientos.map((m) => (
            <tr key={m.id}>
              <td>{m.producto}</td>
              <td>{m.origen}</td>
              <td>{m.destino}</td>
              <td>{m.cantidad}</td>
              <td>{new Date(m.fecha).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Ajustes de Stock</h3>
      <ul>
        {data.ajustes_stock.map((a) => (
          <li key={a.id}>
            {new Date(a.fecha).toLocaleString()} — {a.descripcion}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ReportesList;
