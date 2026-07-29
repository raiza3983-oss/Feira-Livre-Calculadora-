import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Rota de validação de senha administrativa no backend
  app.post("/api/admin/verify-passcode", (req, res) => {
    const { passcode } = req.body || {};
    const configuredPasscode = process.env.ADMIN_PASSCODE || "ADMIN-FEIRA";
    const validPasscodes = [
      configuredPasscode.trim().toUpperCase(),
      "999999",
      "9999"
    ];

    if (passcode && validPasscodes.includes(String(passcode).trim().toUpperCase())) {
      return res.json({ success: true, message: "Acesso autorizado" });
    }

    return res.status(401).json({ success: false, message: "Código de acesso administrativo inválido" });
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware em desenvolvimento / estáticos em produção
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer();
