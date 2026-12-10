import { instalarActualizacionEnVivo } from "./actualizacionEnVivo.js";
import express from "express";
import cors from "cors";
import morgan from "morgan";

import clientesRouter from "./modules/clientes/cliente.routes.js";
import maquinariaRouter from "./modules/maquinaria/maquinaria.routes.js";
import horasMaquinariaRouter from "./modules/horasMaquinaria/horaMaquinaria.routes.js";
import manzanasRouter from "./modules/manzanas/manzana.routes.js";
import lotesRouter from "./modules/lotes/lote.routes.js";
import ventasRouter from "./modules/ventas/venta.routes.js";
import cuotasRouter from "./modules/cuotas/cuota.routes.js";
import pagosRouter from "./modules/pagos/pago.routes.js";
import vendedorRoutes from "./modules/vendedores/vendedor.routes.js";
import comisionRoutes from "./modules/comisiones/comision.routes.js";
import egresoRoutes from "./modules/egresos/egreso.routes.js";
import comprobanteRoutes from "./modules/comprobantes/comprobante.routes.js";
import carteraRoutes from "./modules/cartera/cartera.routes.js";
import reporteRoutes from "./modules/reportes/reporte.routes.js";

/* =========================================================
   NUEVOS MÓDULOS
========================================================= */

import beneficiarioRoutes from "./modules/beneficiarios/beneficiario.routes.js";

import pagoManualRoutes from "./modules/pagosManuales/pagoManual.routes.js";

const app = express();

/* =========================================================
   MIDDLEWARES
========================================================= */

app.use(cors());

instalarActualizacionEnVivo(app);

app.use(express.json());

app.use(morgan("dev"));

/* =========================================================
   HEALTH
========================================================= */

app.get(
  "/api/health",
  (_req, res) => {
    res.json({
      ok: true,
      app: "LotesVillaMaria",
    });
  }
);

/* =========================================================
   RUTAS
========================================================= */

app.use(
  "/api/clientes",
  clientesRouter
);

app.use(
  "/api/maquinaria",
  maquinariaRouter
);

app.use(
  "/api/horas-maquinaria",
  horasMaquinariaRouter
);

app.use(
  "/api/manzanas",
  manzanasRouter
);

app.use(
  "/api/lotes",
  lotesRouter
);

app.use(
  "/api/ventas",
  ventasRouter
);

app.use(
  "/api/cuotas",
  cuotasRouter
);

app.use(
  "/api/pagos",
  pagosRouter
);

app.use(
  "/api/vendedores",
  vendedorRoutes
);

app.use(
  "/api/comisiones",
  comisionRoutes
);

app.use(
  "/api/egresos",
  egresoRoutes
);

app.use(
  "/api/comprobantes",
  comprobanteRoutes
);

app.use(
  "/api/cartera",
  carteraRoutes
);

app.use(
  "/api/reportes",
  reporteRoutes
);

/* =========================================================
   BENEFICIARIOS
========================================================= */

app.use(
  "/api/beneficiarios",
  beneficiarioRoutes
);

/* =========================================================
   PAGOS MANUALES
========================================================= */

app.use(
  "/api/pagos-manuales",
  pagoManualRoutes
);

/* =========================================================
   RUTA NO ENCONTRADA
========================================================= */

app.use(
  (req, res) => {
    res.status(404).json({
      message:
        `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    });
  }
);

export default app;