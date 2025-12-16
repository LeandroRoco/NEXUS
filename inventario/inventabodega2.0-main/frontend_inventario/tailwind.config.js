// tailwind.config.js
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1d4ed8",   // azul fuerte
        success: "#16a34a",   // verde
        danger: "#dc2626",    // rojo
        warning: "#ca8a04",   // amarillo
        dark: "#1e293b",      // gris oscuro
        light: "#f8fafc",     // fondo claro
      },
    },
  },
  plugins: [],
};