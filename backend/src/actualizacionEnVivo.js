import { randomUUID } from "node:crypto";

// Single server process: notify only after successful API mutations.
export function instalarActualizacionEnVivo(app) {
  const clientes = new Set();
  const instancia = randomUUID();
  let revision = 0;
  const estado = () => ({ revision: `${instancia}:${revision}` });
  function enviar(res, evento, datos) {
    if (res.destroyed || res.writableEnded) { clientes.delete(res); return; }
    // A slow client can reconnect and receive the current revision.
    if (res.writableLength > 65536) { clientes.delete(res); res.destroy(); return; }
    res.write(`event: ${evento}\ndata: ${JSON.stringify(datos)}\n\n`);
  }
  app.get("/api/actualizacion-en-vivo/revision", (_req, res) => {
    res.set("Cache-Control", "no-store").json(estado());
  });
  app.get("/api/actualizacion-en-vivo", (_req, res) => {
    res.set({ "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" });
    res.flushHeaders();
    res.write("retry: 2000\n\n");
    clientes.add(res);
    enviar(res, "revision", estado());
    const latido = setInterval(() => enviar(res, "latido", {}), 15000);
    const cerrar = () => { clearInterval(latido); clientes.delete(res); };
    res.once("close", cerrar);
    res.once("error", cerrar);
  });
  app.use((req, res, next) => {
    if (req.path.startsWith("/api/") && ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
      res.once("finish", () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          revision++;
          for (const cliente of clientes) enviar(cliente, "revision", estado());
        }
      });
    }
    next();
  });
}
