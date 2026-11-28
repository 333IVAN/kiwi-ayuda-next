const CLAVE = "kiwi_mascotas";
const API_URL = "http://localhost:9090";

const mascotasIniciales = [
  {
    id: 1,
    nombre: "Luna",
    especie: "Perro",
    edad: "2 años",
    sexo: "Hembra",
    descripcion: "Cariñosa, juguetona y sociable.",
    imagen: "/img/Rusty.jpg",
    disponible: true,
  },
  {
    id: 2,
    nombre: "Michi",
    especie: "Gato",
    edad: "1 año",
    sexo: "Macho",
    descripcion: "Tranquilo y curioso. Busca un hogar.",
    imagen: "https://placehold.co/600x400?text=Michi",
    disponible: true,
  },
  {
    id: 3,
    nombre: "Max",
    especie: "Perro",
    edad: "3 años",
    sexo: "Macho",
    descripcion: "Activo, amistoso y leal.",
    imagen: "https://placehold.co/600x400?text=Max",
    disponible: true,
  },
];

function obtenerDatos() {
  if (typeof window === "undefined") {
    return mascotasIniciales;
  }

  const datosGuardados = localStorage.getItem(CLAVE);

  if (datosGuardados !== null) {
    return JSON.parse(datosGuardados);
  }

  const iniciales = JSON.parse(JSON.stringify(mascotasIniciales));
  localStorage.setItem(CLAVE, JSON.stringify(iniciales));

  return iniciales;
}

function guardarDatos(mascotas) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(CLAVE, JSON.stringify(mascotas));
}

export function obtenerMascotas() {
  return obtenerDatos();
}

export async function obtenerMascotasBackend() {
  const respuesta = await fetch(`${API_URL}/mascotas`);

  if (!respuesta.ok) {
    throw new Error("No se pudieron obtener las mascotas.");
  }

  return await respuesta.json();
}

export function agregarMascota(mascota) {
  const mascotas = obtenerDatos();

  const nuevaMascota = {
    ...mascota,
    id: Date.now(),
  };

  mascotas.push(nuevaMascota);
  guardarDatos(mascotas);

  return nuevaMascota;
}

export function actualizarMascota(id, cambios) {
  const mascotas = obtenerDatos();

  const actualizadas = mascotas.map((mascota) =>
    mascota.id === id
      ? { ...mascota, ...cambios, id: mascota.id }
      : mascota
  );

  guardarDatos(actualizadas);

  return actualizadas.find((mascota) => mascota.id === id) ?? null;
}

export function eliminarMascota(id) {
  const mascotas = obtenerDatos();

  const actualizadas = mascotas.filter(
    (mascota) => mascota.id !== id
  );

  guardarDatos(actualizadas);

  return actualizadas.length < mascotas.length;
}

export async function obtenerPerfilUsuario(rut) {
  const rutSinDv = rut.replace(/\./g, "").split("-")[0];

  const respuesta = await fetch(
    `${API_URL}/usuarios/rut/${encodeURIComponent(rutSinDv)}`
  );

  if (!respuesta.ok) {
    throw new Error("No se pudieron obtener los datos de tu perfil.");
  }

  return await respuesta.json();
}