import React, { useEffect, useState } from "react";
import { getBodegas } from "../api/bodegas";

function BodegasSelect({ value, onChange }) {
  const [bodegas, setBodegas] = useState([]);

  useEffect(() => {
    getBodegas()
      .then(res => setBodegas(res.data))
      .catch(() => setBodegas([]));
  }, []);

  return (
    <select value={value} onChange={onChange}>
      <option value="">Seleccione una bodega</option>
      {bodegas.map(b => (
        <option key={b.id} value={b.id}>
          {b.nombre} (ID {b.id})
        </option>
      ))}
    </select>
  );
}

export default BodegasSelect;
