import React, { useEffect, useState } from "react";
import { getBodegas, createBodega, deleteBodega } from "../api/bodegas";

function BodegasList() {
  const [bodegas, setBodegas] = useState([]);
  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");

  const cargar = () => {
    getBodegas().then(res => setBodegas(res.data));
  };

  useEffect(() => {
    cargar();
  }, []);

  const guardar = () => {
    createBodega({ nombre, direccion }).then(() => {
      setNombre("");
      setDireccion("");
      cargar();
    });
  };

  const eliminar = (id) => {
    if (!window.confirm("¿Eliminar esta bodega?")) return;
    deleteBodega(id).then(() => cargar());
  };

  return (
    <div>
      <h2>Gestión de Bodegas</h2>

      <table border="1" width="100%">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Dirección</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {bodegas.map((b) => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>{b.nombre}</td>
              <td>{b.direccion}</td>
              <td>
                <button onClick={() => eliminar(b.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Crear nueva bodega</h3>
      <input value={nombre} placeholder="Nombre" onChange={(e) => setNombre(e.target.value)} />
      <input value={direccion} placeholder="Dirección" onChange={(e) => setDireccion(e.target.value)} />
      <button onClick={guardar}>Guardar</button>
    </div>
  );
}

export default BodegasList;
