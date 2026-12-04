const API_URL = "http://localhost:9090";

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

export async function obtenerMascotasBackend(token) {
  const respuesta = await fetch(`${API_URL}/mascotas`, {
    headers: obtenerHeaders(token),
  });

  const mascotas = await procesarRespuesta(
    respuesta,
    "No se pudieron obtener las mascotas."
  );

  if (!Array.isArray(mascotas)) {
    throw new Error("La respuesta del servidor no contiene una lista válida.");
  }

  return mascotas;
}

export async function obtenerMascotas(token) {
  return await obtenerMascotasBackend(token);
}

export async function agregarMascota(mascota, token) {
  const respuesta = await fetch(`${API_URL}/mascotas`, {
    method: "POST",
    headers: obtenerHeaders(token, true),
    body: JSON.stringify(mascota),
  });

  return await procesarRespuesta(
    respuesta,
    "No se pudo registrar la mascota."
  );
}

export async function actualizarMascota(id, cambios, token) {
  const respuesta = await fetch(`${API_URL}/mascotas/${id}`, {
    method: "PUT",
    headers: obtenerHeaders(token, true),
    body: JSON.stringify(cambios),
  });

  return await procesarRespuesta(
    respuesta,
    "No se pudieron actualizar los datos de la mascota."
  );
}

export async function eliminarMascota(id, token) {
  const respuesta = await fetch(`${API_URL}/mascotas/${id}`, {
    method: "DELETE",
    headers: obtenerHeaders(token),
  });

  return await procesarRespuesta(
    respuesta,
    "No se pudo eliminar la mascota."
  );
}

export async function obtenerPerfilUsuario(rut) {
  const rutSinDv = rut.replace(/\./g, "").split("-")[0];

  const respuesta = await fetch(
    `${API_URL}/usuarios/rut/${encodeURIComponent(rutSinDv)}`
  );

  return await procesarRespuesta(
    respuesta,
    "No se pudieron obtener los datos de tu perfil."
  );
}
