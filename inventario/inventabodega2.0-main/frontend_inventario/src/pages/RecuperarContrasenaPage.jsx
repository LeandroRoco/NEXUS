import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function RecuperarContrasenaPage() {
  const [credencial, setCredencial] = useState("");
  const [motivo, setMotivo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const navigate = useNavigate();

  const recuperar = async (e) => {
    e.preventDefault();
    setMensaje("");

    try {
      const resp = await fetch("http://127.0.0.1:8000/api/recuperar_contrasena/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credencial, motivo }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setMensaje(data.error || "Error en el proceso.");
        return;
      }

      setMensaje(
        `Contraseña generada: ${data.contraseña_temporal} (Cámbiala al iniciar sesión)`
      );
    } catch (error) {
      setMensaje("No se pudo conectar con el servidor.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-950 to-black relative">

      {/* BOTÓN VOLVER */}
      <div className="absolute top-8 left-8">
        <button
          onClick={() => navigate("/")}
          className="text-cyan-300 hover:text-cyan-200 text-sm uppercase tracking-[0.25em]"
        >
          ← Volver
        </button>
      </div>

      <div className="bg-black/60 border border-cyan-400/40 rounded-3xl backdrop-blur-xl p-8 w-[400px] shadow-2xl">
        
        <h2 className="text-center text-2xl mb-6 text-cyan-300 font-orbitron tracking-[0.25em]">
          Recuperar Contraseña
        </h2>

        <form onSubmit={recuperar} className="space-y-5">
          <div>
            <label className="text-cyan-200 uppercase text-xs tracking-[0.25em]">
              Credencial
            </label>
            <input
              type="number"
              className="w-full px-4 py-3 mt-2 rounded-xl bg-slate-900/80 border border-cyan-500/40 text-cyan-100"
              value={credencial}
              onChange={(e) => setCredencial(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-cyan-200 uppercase text-xs tracking-[0.25em]">
              Motivo
            </label>
            <textarea
              className="w-full px-4 py-3 mt-2 rounded-xl bg-slate-900/80 border border-purple-500/40 text-purple-100"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-500 text-black font-orbitron tracking-[0.25em]"
          >
            Recuperar
          </button>
        </form>

        {mensaje && (
          <p className="mt-6 text-center text-cyan-300 text-sm">{mensaje}</p>
        )}
      </div>
    </div>
  );
}
