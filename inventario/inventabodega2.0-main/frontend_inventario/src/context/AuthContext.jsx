// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // ======================================================
  //     CARGAR SESIÓN DESDE localStorage AL INICIAR
  // ======================================================
  useEffect(() => {
    const token = localStorage.getItem("access");
    const rol = localStorage.getItem("rol");
    const bodega_asignada = localStorage.getItem("bodega_asignada");
    const password_temporal = localStorage.getItem("password_temporal");

    if (token) {
      setUser({
        token,
        rol,
        bodega_asignada,
        password_temporal: password_temporal === "true",
      });

      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }

    // Sincronización entre pestañas / cambios en localStorage
    const handleStorage = (e) => {
      if (e.key === "access") {
        if (e.newValue) {
          setUser({
            token: e.newValue,
            rol: localStorage.getItem("rol"),
            bodega_asignada: localStorage.getItem("bodega_asignada"),
            password_temporal:
              localStorage.getItem("password_temporal") === "true",
          });

          api.defaults.headers.common["Authorization"] = `Bearer ${e.newValue}`;
        } else {
          setUser(null);
          delete api.defaults.headers.common["Authorization"];
        }
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // ======================================================
  //                     LOGIN
  // ======================================================
  const login = async (username, password) => {
    try {
      const res = await api.post("login/", { username, password });

      const {
        access,
        refresh,
        rol,
        username: uname,
        password_temporal,
      } = res.data;

      // Guardar sesión
      localStorage.setItem("access", access);
      localStorage.setItem("refresh", refresh);
      localStorage.setItem("rol", rol);
      localStorage.setItem("username", uname);
      localStorage.setItem("password_temporal", password_temporal ? "true" : "false");

      setUser({
        username: uname,
        rol,
        token: access,
        password_temporal,
      });

      api.defaults.headers.common["Authorization"] = `Bearer ${access}`;

      // 🔥 CONTRASEÑA TEMPORAL → FORZAR CAMBIO
      if (password_temporal === true) {
        window.location.href = "/cambiar-password";
        return;
      }

      // 🔥 LOGIN NORMAL SEGÚN ROL
      if (rol === "ADMIN") {
        window.location.href = "/dashboard-admin";
      } else if (rol === "JEFE") {
        window.location.href = "/dashboard-jefe";
      } else if (rol === "BODEGUERO") {
        window.location.href = "/dashboard-bodeguero";
      }
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      throw error;
    }
  };

  // ======================================================
  //                   LOGOUT
  // ======================================================
  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("rol");
    localStorage.removeItem("bodega_asignada");
    localStorage.removeItem("password_temporal");

    setUser(null);
    delete api.defaults.headers.common["Authorization"];
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout, login }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
