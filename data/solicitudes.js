const CLAVE = "kiwi_solicitudes";

function obtenerDatos() {
  if (typeof window === "undefined") {
    return [];
  }

  const datosGuardados = localStorage.getItem(CLAVE);

  return datosGuardados ? JSON.parse(datosGuardados) : [];
}

export function obtenerSolicitudes() {
  return obtenerDatos();
}

export function agregarSolicitud(solicitud) {
  const solicitudes = obtenerDatos();

  const nuevaSolicitud = {
    ...solicitud,
    id: Date.now(),
    fecha: new Date().toISOString(),
    estado: "Pendiente",
  };

  solicitudes.push(nuevaSolicitud);

  localStorage.setItem(CLAVE, JSON.stringify(solicitudes));

  return nuevaSolicitud;
}

export function actualizarEstadoSolicitud(id, nuevoEstado) {
  const solicitudes = obtenerDatos();

  const actualizadas = solicitudes.map((solicitud) =>
    solicitud.id === id
      ? { ...solicitud, estado: nuevoEstado }
      : solicitud
  );

  localStorage.setItem(CLAVE, JSON.stringify(actualizadas));

  return actualizadas.find((solicitud) => solicitud.id === id) ?? null;
}

export function eliminarSolicitud(id) {
  const solicitudes = obtenerDatos();

  const actualizadas = solicitudes.filter(
    (solicitud) => solicitud.id !== id
  );

  localStorage.setItem(CLAVE, JSON.stringify(actualizadas));

  return actualizadas.length < solicitudes.length;
}
