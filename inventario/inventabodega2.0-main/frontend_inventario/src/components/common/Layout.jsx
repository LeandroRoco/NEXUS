// src/components/common/Layout.jsx — VERSIÓN PRO CORREGIDA
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "./Sidebar";

export default function Layout({ children }) {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">
      
      {/* TOPBAR */}
      <header className="bg-black/50 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
          
          {/* TÍTULO */}
          <div className="flex items-center gap-8">
            <h1 className="text-5xl font-black bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              NEXUS INVENTORY
            </h1>

            <span className="bg-gradient-to-r from-cyan-600 to-purple-600 px-6 py-2 rounded-full text-lg font-bold">
              {user?.rol}
            </span>
          </div>

          {/* BOTÓN LOGOUT */}
          <button
            onClick={logout}
            className="bg-red-600 hover:bg-red-700 px-8 py-4 rounded-xl font-bold transition"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* CONTENEDOR PRINCIPAL */}
      <div className="flex">

        {/* SIDEBAR DINÁMICO PRO */}
        <Sidebar />

        {/* CONTENIDO */}
        <main className="flex-1 p-10">
          <div className="bg-black/30 backdrop-blur-xl rounded-3xl p-10 min-h-screen border border-white/10">
            {children}
          </div>
        </main>

      </div>
    </div>
  );
}
