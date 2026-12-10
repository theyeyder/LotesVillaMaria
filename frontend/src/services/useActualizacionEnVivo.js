import { useEffect, useRef } from "react";
import { haySolicitudesActivas, URL_ACTUALIZACION } from "./api.js";

// One shared stream per browser tab, only while a data page is mounted.
const suscriptores = new Set();
let fuente = null, intervalo = null, ultimaRevision = null, conectado = false;
let generacion = 0, consultando = false, ultimoLatido = 0;
function recibir(datos) {
  if (typeof datos?.revision !== "string" || datos.revision === ultimaRevision) return;
  ultimaRevision = datos.revision;
  for (const avisar of suscriptores) avisar();
}
async function consultarRevision() {
  if (consultando || (conectado && Date.now() - ultimoLatido < 35000)) return;
  const actual = generacion;
  consultando = true;
  const controller = new AbortController();
  const limite = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(URL_ACTUALIZACION + "/revision", { cache: "no-store", signal: controller.signal });
    if (res.ok) {
      const datos = await res.json();
      if (actual === generacion && !conectado) recibir(datos);
    }
  } catch { /* The next poll or reconnect will retry. */ }
  finally { clearTimeout(limite); if (actual === generacion) consultando = false; }
}
function iniciar() {
  generacion++;
  ultimaRevision = null;
  conectado = false;
  consultando = false;
  if (typeof EventSource !== "undefined") {
    fuente = new EventSource(URL_ACTUALIZACION);
    fuente.onopen = () => { conectado = true; ultimoLatido = Date.now(); };
    fuente.onerror = () => { conectado = false; };
    fuente.addEventListener("latido", () => { ultimoLatido = Date.now(); });
    fuente.addEventListener("revision", (evento) => {
      ultimoLatido = Date.now();
      try { recibir(JSON.parse(evento.data)); } catch { /* invalid event */ }
    });
  }
  intervalo = setInterval(() => {
    if (conectado && Date.now() - ultimoLatido >= 35000) {
      conectado = false;
      fuente?.close(); fuente = null;
    }
    consultarRevision();
  }, 5000);
}
function suscribir(avisar) {
  suscriptores.add(avisar);
  if (suscriptores.size === 1) iniciar();
  else avisar();
  return () => {
    suscriptores.delete(avisar);
    if (!suscriptores.size) {
      generacion++; fuente?.close(); fuente = null;
      clearInterval(intervalo); intervalo = null; conectado = false;
    }
  };
}
export const useFiltrosEnVivo = (inicial) => useRef(inicial);
const selectorModal = 'dialog[open], [role="dialog"][aria-modal="true"], [class*="-modal-overlay"], [class*="-modal-backdrop"], .horas-pago-backdrop, .venta-eliminar-overlay';
function hayModal() {
  return Array.from(document.querySelectorAll(selectorModal)).some(el => el.getClientRects().length > 0);
}
export function useActualizacionEnVivo(recargar, bloqueado = false) {
  const actual = useRef({ recargar, bloqueado });
  actual.current = { recargar, bloqueado };
  useEffect(() => {
    let pendiente = false, ejecutando = false, cerrado = false, imprimiendo = false;
    let ultimoCambio = 0, ultimaEdicion = 0;
    const editando = () => { ultimaEdicion = Date.now(); };
    const antes = () => { imprimiendo = true; };
    const despues = () => { imprimiendo = false; };
    const aviso = () => { pendiente = true; ultimoCambio = Date.now(); };
    const quitar = suscribir(aviso);
    async function intentar() {
      if (cerrado || !pendiente || ejecutando || Date.now() - ultimoCambio < 300 || actual.current.bloqueado || imprimiendo || document.hidden || haySolicitudesActivas() || hayModal()) return;
      // Do not refresh while a user is actively editing a field.
      const foco = document.activeElement;
      if (Date.now() - ultimaEdicion < 1500 && foco?.matches('input, textarea, select, [contenteditable="true"]')) return;
      pendiente = false; ejecutando = true;
      try { await actual.current.recargar(); }
      catch { pendiente = true; ultimoCambio = Date.now() + 2000; }
      finally { ejecutando = false; }
    }
    const reloj = setInterval(intentar, 500);
    document.addEventListener("input", editando, true);
    window.addEventListener("beforeprint", antes);
    window.addEventListener("afterprint", despues);
    return () => {
      cerrado = true; quitar(); clearInterval(reloj);
      document.removeEventListener("input", editando, true);
      window.removeEventListener("beforeprint", antes);
      window.removeEventListener("afterprint", despues);
    };
  }, []);
}
