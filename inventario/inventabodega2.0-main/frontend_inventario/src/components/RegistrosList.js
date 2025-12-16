import React, { useEffect, useState } from "react";
import axios from "axios";

function RegistrosList() {
  const [registros, setRegistros] = useState([]);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/registros/")
      .then(res => setRegistros(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h2>Informe de Movimientos</h2>
      <ul>
        {registros.map(reg => (
          <li key={reg.id}>
              {new Date(reg.fecha).toLocaleString()} – {reg.descripcion}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default RegistrosList;
