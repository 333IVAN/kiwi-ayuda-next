const API_URL = "http://localhost:9090";

export async function obtenerSolicitudes(token) {
  const respuesta = await fetch(
    `${API_URL}/mascotas/solicitudes-adopcion`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!respuesta.ok) {
    throw new Error("No se pudieron obtener las solicitudes.");
  }

  return await respuesta.json();
}

export async function agregarSolicitud(solicitud, token) {
  const respuesta = await fetch(
    `${API_URL}/mascotas/solicitudes-adopcion`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(solicitud),
    }
  );

  if (!respuesta.ok) {
    const mensaje = await respuesta.text();
    throw new Error(mensaje || "No se pudo registrar la solicitud.");
  }

  return await respuesta.json();
}

export async function actualizarEstadoSolicitud(id, nuevoEstado, token) {
  const respuesta = await fetch(
    `${API_URL}/mascotas/solicitudes-adopcion/${id}/estado?estado=${encodeURIComponent(nuevoEstado)}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!respuesta.ok) {
    throw new Error("No se pudo actualizar el estado de la solicitud.");
  }

  return await respuesta.json();
}

export async function eliminarSolicitud(id, token) {
  const respuesta = await fetch(
    `${API_URL}/mascotas/solicitudes-adopcion/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!respuesta.ok) {
    throw new Error("No se pudo eliminar la solicitud.");
  }

  return true;
}
