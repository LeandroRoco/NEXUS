// src/pages/Login.js
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("login/", {
        username,
        password,
      });

      console.log("Respuesta login:", res.data);

      const token = res.data.access;
      const rol = res.data.rol;

      if (!token) {
        alert("El backend no devolvió token.");
        return;
      }

      // Guardar token y rol
      localStorage.setItem("access", token);
      localStorage.setItem("rol", rol);

      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser({ token, rol });

      navigate("/inventario");

    } catch (err) {
      console.error("Error login:", err.response || err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Credenciales inválidas";
      alert(msg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <form onSubmit={handleSubmit} className="bg-black/50 p-8 rounded-xl backdrop-blur-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center text-cyan-300">Iniciar Sesión</h2>

        <input
         type="text"
         placeholder="Username (NO email)"
         className="w-full border p-2 mb-4 rounded bg-black/30 text-white"
         value={username}
         onChange={(e) => setUsername(e.target.value)}
         required
        />


        <input
          type="password"
          placeholder="Contraseña"
          className="w-full border p-2 mb-6 rounded bg-black/30 text-white"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          className="w-full bg-cyan-500 text-black p-2 rounded hover:scale-105 transition"
        >
          Entrar
        </button>
      </form>
    </div>
  );
}
