const API_URL = "http://localhost:9090";

function obtenerHeaders(token, incluirJson = false) {
  const headers = {};

  if (incluirJson) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function procesarRespuesta(respuesta, mensajeError) {
  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(detalle || mensajeError);
  }

  if (respuesta.status === 204) {
    return true;
  }

  return await respuesta.json();
}

export async function obtenerSolicitudes(token) {
  const respuesta = await fetch(
    `${API_URL}/mascotas/solicitudes-adopcion`,
    {
      method: "GET",
      headers: obtenerHeaders(token),
    }
  );

  const datos = await procesarRespuesta(
    respuesta,
    "No se pudieron obtener las solicitudes."
  );

  if (!Array.isArray(datos)) {
    throw new Error("El servidor no devolvió una lista de solicitudes.");
  }

  return datos;
}

export async function agregarSolicitud(solicitud, token) {
  const respuesta = await fetch(
    `${API_URL}/mascotas/solicitudes-adopcion`,
    {
      method: "POST",
      headers: obtenerHeaders(token, true),
      body: JSON.stringify(solicitud),
    }
  );

  return await procesarRespuesta(
    respuesta,
    "No se pudo registrar la solicitud."
  );
}

export async function actualizarSolicitud(id, solicitud, token) {
  const respuesta = await fetch(
    `${API_URL}/mascotas/solicitudes-adopcion/${id}`,
    {
      method: "PUT",
      headers: obtenerHeaders(token, true),
      body: JSON.stringify(solicitud),
    }
  );

  return await procesarRespuesta(
    respuesta,
    "No se pudo actualizar la solicitud."
  );
}

export async function actualizarEstadoSolicitud(id, nuevoEstado, token) {
  const respuesta = await fetch(
    `${API_URL}/mascotas/solicitudes-adopcion/${id}/estado?estado=${encodeURIComponent(nuevoEstado)}`,
    {
      method: "PATCH",
      headers: obtenerHeaders(token),
    }
  );

  return await procesarRespuesta(
    respuesta,
    "No se pudo actualizar el estado de la solicitud."
  );
}

export async function eliminarSolicitud(id, token) {
  const respuesta = await fetch(
    `${API_URL}/mascotas/solicitudes-adopcion/${id}`,
    {
      method: "DELETE",
      headers: obtenerHeaders(token),
    }
  );

  return await procesarRespuesta(
    respuesta,
    "No se pudo eliminar la solicitud."
  );
}
