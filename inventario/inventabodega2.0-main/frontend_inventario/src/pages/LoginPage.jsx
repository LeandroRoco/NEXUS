// src/pages/LoginPage.jsx — NEXUS GALAXY LOGIN v3.5 (FINAL CORREGIDO)
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { setUser } = useAuth();
  const navigate = useNavigate();

  // ===================================================
  //   AUTOLOGIN — CORREGIDO Y SEGURO
  // ===================================================
  useEffect(() => {
    const token = localStorage.getItem("access");
    const rol = localStorage.getItem("rol");
    const passTemp = localStorage.getItem("password_temporal");

    console.log("AUTOLOGIN → token:", token);
    console.log("AUTOLOGIN → rol:", rol);
    console.log("AUTOLOGIN → passTemp:", passTemp);

    // 🔥 1) Si la contraseña es temporal → cambiarla SÍ O SÍ
    if (passTemp === "true") {
      console.log("⚠ Redirigiendo a cambiar contraseña (clave temporal)");
      navigate("/cambiar-password");
      return;
    }

    // 🔥 2) Si NO existe password_temporal → sesión inválida, limpiar
    if (passTemp === null || passTemp === undefined) {
      console.log("⚠ No hay password_temporal — limpiando sesión");
      localStorage.clear();
      return;
    }

    // 🚀 3) Usuario con sesión válida → enviar a su dashboard
    if (token && rol && passTemp === "false") {
      console.log("🚀 Redirigiendo según rol…");

      if (rol === "ADMIN") navigate("/dashboard-admin");
      if (rol === "JEFE") navigate("/dashboard-jefe");
      if (rol === "BODEGUERO") navigate("/dashboard-bodeguero");
    }
  }, [navigate]);

  // ===================================================
  //                  LOGIN HANDLER
  // ===================================================
  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");

  try {
    const res = await api.post("login/", {
      username: username.trim(),
      password,
    });

    // === GUARDAR TOKEN CORRECTAMENTE ===
    localStorage.setItem("access", res.data.access);
    localStorage.setItem("refresh", res.data.refresh);
    localStorage.setItem("rol", res.data.rol);
    localStorage.setItem("username", res.data.username);
    localStorage.setItem("password_temporal", res.data.password_temporal ? "true" : "false");

    api.defaults.headers.common["Authorization"] = `Bearer ${res.data.access}`;


    // Actualizar contexto
    setUser({
      token: res.data.access,
      rol: res.data.rol,
      username: res.data.username,
      password_temporal: res.data.password_temporal,
    });

    // Si la contraseña es temporal, obligar a cambiarla
    if (res.data.password_temporal === true) {
      navigate("/cambiar-password");
      return;
    }

    // Redirección por rol
    if (res.data.rol === "ADMIN") navigate("/dashboard-admin");
    if (res.data.rol === "JEFE") navigate("/dashboard-jefe");
    if (res.data.rol === "BODEGUERO") navigate("/dashboard-bodeguero");

  } catch (err) {
    console.error(err);
    setError("Credenciales inválidas");
  } finally {
    setLoading(false);
  }
};


  // ===================================================
  //                        UI LOGIN
  // ===================================================
  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center px-4">

      {/* FONDOS GALÁCTICOS */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-slate-950 to-black" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.25),_transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(168,85,247,0.25),_transparent_60%)]" />

      {/* PARTÍCULAS */}
      <div className="pointer-events-none">
        {[...Array(35)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 20}s`,
            }}
          />
        ))}
      </div>

      {/* CONTENEDOR CENTRAL */}
      <div className="relative z-10 max-w-md w-full">

        {/* TÍTULOS */}
        <div className="text-center mb-8">
          <h1 className="font-orbitron text-5xl md:text-6xl font-extrabold tracking-[0.3em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-400 to-purple-400">
            NEXUS
          </h1>
          <p className="mt-3 text-cyan-100/80 text-sm md:text-base tracking-[0.25em] uppercase">
            Sistema Neural de Inventario
          </p>
          <p className="mt-2 text-xs text-cyan-200/60 tracking-[0.35em] uppercase">
            Acceso restringido v5.0
          </p>
        </div>

        {/* CARD LOGIN */}
        <div className="bg-black/60 border border-cyan-400/40 rounded-3xl shadow-2xl backdrop-blur-xl p-8 md:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* USUARIO */}
            <div>
              <label className="block text-xs tracking-[0.25em] uppercase text-cyan-200/70 mb-2">
                Usuario
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-slate-900/80 border border-cyan-500/40 text-cyan-100"
                placeholder="Ingresa tu usuario"
                required
              />
            </div>

            {/* CONTRASEÑA */}
            <div>
              <label className="block text-xs tracking-[0.25em] uppercase text-cyan-200/70 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-slate-900/80 border border-purple-500/40 text-purple-100"
                placeholder="Ingresa tu contraseña"
                required
              />
            </div>

            {/* ERROR */}
            {error && (
              <div className="rounded-2xl border border-red-500/70 bg-red-900/50 px-4 py-3 text-center">
                <p className="text-red-200 text-xs md:text-sm tracking-[0.18em] uppercase font-orbitron">
                  {error}
                </p>
              </div>
            )}

            {/* BOTÓN LOGIN */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-500 text-black font-orbitron tracking-[0.25em] uppercase shadow-lg disabled:opacity-60"
            >
              {loading ? "Conectando..." : "Ingresar al Nexus"}
            </button>

            {/* OLVIDAR CONTRASEÑA */}
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => navigate("/recuperar-contrasena")}
                className="text-cyan-300 hover:text-cyan-200 text-xs tracking-[0.25em] uppercase underline"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

          </form>

          <p className="mt-6 text-center text-[10px] text-slate-300/60 tracking-[0.25em] uppercase">
            © 2077 Nexus Corporation — Todos los derechos reservados
          </p>
        </div>
      </div>
    </div>
  );
}
