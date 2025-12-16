// src/pages/CambiarPasswordPage.jsx — NEXUS DESIGN v5.0 (Integrado con AuthContext)
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function CambiarPasswordPage() {
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");

  const navigate = useNavigate();
  const { setUser } = useAuth(); // Necesario para actualizar estado global

  const cambiar = async (e) => {
    e.preventDefault();
    setMsg("");

    if (newPass !== confirm) {
      setMsg("⚠ Las contraseñas no coinciden");
      return;
    }

    try {
      const res = await api.post("cambiar_password/", {
        nueva_password: newPass,
      });

      // ⭐ EL BACKEND ENVÍA TOKENS Y DATOS DEL USUARIO
      const { access, refresh, rol, username } = res.data;

      // Guardar en localStorage
      localStorage.setItem("access", access);
      localStorage.setItem("refresh", refresh);
      localStorage.setItem("rol", rol);
      localStorage.setItem("username", username);
      localStorage.setItem("password_temporal", "false");

      // ⭐ IMPORTANTE: Actualizar AuthContext
      setUser({
        username,
        rol,
        token: access,
        password_temporal: false,
      });

      setMsg("✔ Contraseña actualizada. Redirigiendo...");

      // ⭐ REDIRECCIÓN SEGÚN ROL
      setTimeout(() => {
        if (rol === "ADMIN") navigate("/dashboard-admin");
        else if (rol === "JEFE") navigate("/dashboard-jefe");
        else if (rol === "BODEGUERO") navigate("/dashboard-bodeguero");
        else navigate("/");
      }, 1200);

    } catch (err) {
      console.error(err);
      setMsg("❌ Error al cambiar contraseña.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-indigo-900 via-slate-950 to-black p-4">

      {/* EFECTO GALÁCTICO SUPERIOR */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_60%)]"></div>

      {/* EFECTO GALÁCTICO INFERIOR */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(168,85,247,0.18),_transparent_60%)]"></div>

      {/* TARJETA NEXUS */}
      <div className="relative z-10 w-full max-w-md bg-black/50 backdrop-blur-xl shadow-2xl rounded-3xl border border-cyan-400/40 p-10">

        {/* TÍTULO */}
        <h2 className="text-center text-3xl font-orbitron tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-400 to-purple-400 mb-8">
          CAMBIAR CONTRASEÑA
        </h2>

        {/* FORM */}
        <form onSubmit={cambiar} className="space-y-6">

          {/* NUEVA CONTRASEÑA */}
          <div>
            <label className="text-xs uppercase tracking-[0.25em] text-cyan-200/80">
              Nueva contraseña
            </label>
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="w-full mt-2 px-4 py-3 rounded-xl bg-slate-900/80 border border-cyan-500/40 text-cyan-100 focus:ring-2 focus:ring-cyan-400 transition"
              required
            />
          </div>

          {/* CONFIRMAR */}
          <div>
            <label className="text-xs uppercase tracking-[0.25em] text-purple-200/80">
              Confirmar contraseña
            </label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full mt-2 px-4 py-3 rounded-xl bg-slate-900/80 border border-purple-500/40 text-purple-100 focus:ring-2 focus:ring-purple-400 transition"
              required
            />
          </div>

          {/* MENSAJE */}
          {msg && (
            <p className="text-center text-sm mt-3 text-cyan-300 font-orbitron tracking-wide">
              {msg}
            </p>
          )}

          {/* BOTÓN */}
          <button
            type="submit"
            className="w-full mt-4 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-500 text-black font-orbitron tracking-[0.25em] uppercase shadow-lg hover:scale-[1.02] active:scale-[0.97] transition"
          >
            Guardar nueva contraseña
          </button>
        </form>

        {/* PIE DE PÁGINA */}
        <p className="mt-6 text-center text-[10px] text-slate-300/40 tracking-[0.25em] uppercase">
          © 2077 Nexus Corporation — Sistema Neural de Inventario
        </p>

      </div>
    </div>
  );
}
