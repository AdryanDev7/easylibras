import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Em desenvolvimento (npm run dev) o Vite serve a página em :5173 e repassa
// as rotas da API para o FastAPI. Em produção (npm run build) o resultado vai
// para dist/ e é servido pelo próprio FastAPI, então nada disso é usado.
const API = process.env.VITE_API_URL || "http://localhost:8000";
const ROTAS_DA_API = ["/health", "/labels", "/reload", "/sinais", "/models"];

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      ...Object.fromEntries(ROTAS_DA_API.map((rota) => [rota, API])),
      "/ws": { target: API.replace(/^http/, "ws"), ws: true },
    },
  },
  build: { outDir: "dist" },
  test: { environment: "node", include: ["src/**/*.test.{js,jsx}"] },
});
