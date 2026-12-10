import axios from "axios";

/* =========================================================
   URL DE LA API
========================================================= */

const API_BASE_URL =
  import.meta.env.PROD
    ? "/api"
    : `${window.location.protocol}//${window.location.hostname}:5000/api`;

/* =========================================================
   AXIOS
========================================================= */

const api = axios.create({
  baseURL:
    API_BASE_URL,
});

let solicitudesActivas = 0;
export const haySolicitudesActivas = () => solicitudesActivas > 0;
export const URL_ACTUALIZACION = API_BASE_URL + "/actualizacion-en-vivo";

api.interceptors.request.use((config) => {
  solicitudesActivas++;
  config.vmSolicitudActiva = true;
  return config;
});
function finalizar(config) {
  if (config?.vmSolicitudActiva) {
    config.vmSolicitudActiva = false;
    solicitudesActivas = Math.max(0, solicitudesActivas - 1);
  }
}
api.interceptors.response.use((respuesta) => {
  finalizar(respuesta.config);
  return respuesta;
}, (error) => {
  finalizar(error.config);
  return Promise.reject(error);
});

export default api;