// src/api/api.js — NEXUS API CORE v7.0
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/", // backend Django
  headers: {
    "Content-Type": "application/json",
  },
});

// =============================
// INTERCEPTOR DE REQUEST
//  - Agrega token Bearer
//  - Muestra logs de debug
// =============================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access"); // SimpleJWT access token

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log de depuración
    try {
      const base = config.baseURL || "";
      const url = typeof config.url === "string" ? config.url : "";
      const method = (config.method || "get").toUpperCase();
      // Ej: 📡 POST http://127.0.0.1:8000/api/productos/crear/
      console.log(`📡 ${method} ${base}${url}`);
    } catch (e) {
      console.warn("No se pudo loguear la request:", e);
    }

    return config;
  },
  (error) => {
    console.error("❌ Error en request interceptor:", error);
    return Promise.reject(error);
  }
);

// =============================
// INTERCEPTOR DE RESPUESTA
//  - Logs
//  - Manejo global de 401
// =============================
api.interceptors.response.use(
  (response) => {
    console.log(`✅ Response OK: ${response.status}`, response.config?.url);
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    console.error("❌ Error en response:", status, data);

    if (status === 401) {
      // Sesión expirada / token inválido
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      localStorage.removeItem("rol");
      localStorage.removeItem("username");

      window.location.href = "/"; // login
    }

    return Promise.reject(error);
  }
);

// ======================================
// FUNCIONES NEXUS — PRODUCTOS
// ======================================

export const crearProducto = (data) => {
  // POST http://127.0.0.1:8000/api/productos/crear/
  return api.post("productos/crear/", data);
};

export const obtenerProductos = () => {
  // GET http://127.0.0.1:8000/api/productos/
  return api.get("productos/");
};

export default api;
