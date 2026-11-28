
const CLAVE_USUARIOS = "kiwi_usuarios";

const ADMIN_PRUEBA = {
  id: 1,
  pnombre: "Administrador",
  snombre: "",
  appaterno: "Kiwi",
  apmaterno: "Ayuda",
  rut: 11111111,
  dv: "1",
  correo: "admin@kiwiayuda.cl",
  contrasena: "Admin123!",
  telefono: "912345678",
  direccion_id: null,
  roles: [1, 3],
};

export function obtenerUsuarios() {
  try {
    const usuarios = JSON.parse(localStorage.getItem(CLAVE_USUARIOS)) || [];
    const existeAdmin = usuarios.some(
      (usuario) => usuario.correo?.toLowerCase() === ADMIN_PRUEBA.correo
    );

    if (!existeAdmin) {
      usuarios.push(ADMIN_PRUEBA);
      localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuarios));
    }

    return usuarios;
  } catch {
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify([ADMIN_PRUEBA]));
    return [ADMIN_PRUEBA];
  }
}

export function validarRut(rutCompleto) {
  const rutLimpio = rutCompleto
    .toString()
    .replace(/\./g, "")
    .replace(/-/g, "")
    .replace(/\s/g, "")
    .toUpperCase();

  if (!/^\d{7,8}[0-9K]$/.test(rutLimpio)) {
    return null;
  }

  const cuerpo = rutLimpio.slice(0, -1);
  const dvIngresado = rutLimpio.slice(-1);

  let suma = 0;
  let multiplicador = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const resto = 11 - (suma % 11);
  const dvCalculado =
    resto === 11 ? "0" : resto === 10 ? "K" : String(resto);

  if (dvCalculado !== dvIngresado) {
    return null;
  }

  return {
    rut: Number(cuerpo),
    dv: dvIngresado,
  };
}

export function registrarUsuario(datos) {
  const usuarios = obtenerUsuarios();
  const correo = datos.correo.trim().toLowerCase();
  const rutValidado = validarRut(datos.rutCompleto);

  if (!rutValidado) {
    throw new Error("El RUT ingresado no es válido.");
  }

  const existeCorreo = usuarios.some(
    (usuario) => usuario.correo.toLowerCase() === correo
  );

  if (existeCorreo) {
    throw new Error("Ya existe una cuenta con ese correo.");
  }

  const existeRut = usuarios.some(
    (usuario) =>
      Number(usuario.rut) === rutValidado.rut &&
      usuario.dv.toUpperCase() === rutValidado.dv
  );

  if (existeRut) {
    throw new Error("Ya existe una cuenta con ese RUT.");
  }

  const nuevoUsuario = {
    id: Date.now(),
    pnombre: datos.pnombre.trim(),
    snombre: datos.snombre.trim(),
    appaterno: datos.appaterno.trim(),
    apmaterno: datos.apmaterno.trim(),
    rut: rutValidado.rut,
    dv: rutValidado.dv,
    correo,
    contrasena: datos.contrasena,
    telefono: datos.telefono.trim(),
    direccion_id: null,
    roles: [Number(datos.rol) === 1 ? 1 : 3],
  };

  usuarios.push(nuevoUsuario);
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuarios));

  return nuevoUsuario;
}

export function validarLogin(correo, contrasena) {
  const usuarios = obtenerUsuarios();

  const usuario = usuarios.find(
    (u) =>
      u.correo.toLowerCase() === correo.trim().toLowerCase() &&
      u.contrasena === contrasena
  );

  if (!usuario) {
    throw new Error("Correo o contraseña incorrectos.");
  }

  return usuario;
}

export function actualizarUsuario(id, datos) {
  const usuarios = obtenerUsuarios();
  const indice = usuarios.findIndex((usuario) => usuario.id === id);

  if (indice === -1) {
    return null;
  }

  const correo = datos.correo.trim().toLowerCase();
  const rutValidado = validarRut(datos.run);

  if (!rutValidado) {
    throw new Error("El RUN ingresado no es válido.");
  }

  const existeCorreo = usuarios.some(
    (usuario) => usuario.id !== id && usuario.correo.toLowerCase() === correo
  );

  if (existeCorreo) {
    throw new Error("Ya existe una cuenta con ese correo.");
  }

  const existeRut = usuarios.some(
    (usuario) =>
      usuario.id !== id &&
      Number(usuario.rut) === rutValidado.rut &&
      usuario.dv.toUpperCase() === rutValidado.dv
  );

  if (existeRut) {
    throw new Error("Ya existe una cuenta con ese RUN.");
  }

  const actualizado = {
    ...usuarios[indice],
    pnombre: datos.nombre.trim(),
    snombre: (datos.segundoNombre || "").trim(),
    appaterno: datos.apellidoPaterno.trim(),
    apmaterno: (datos.apellidoMaterno || "").trim(),
    rut: rutValidado.rut,
    dv: rutValidado.dv,
    correo,
    fechaNacimiento: datos.fechaNacimiento || "",
  };

  usuarios[indice] = actualizado;
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuarios));

  return actualizado;
}

export function eliminarUsuario(id) {
  const usuarios = obtenerUsuarios();
  const usuario = usuarios.find((u) => u.id === id);

  if (!usuario) {
    return false;
  }

  if (usuario.roles?.includes(1)) {
    throw new Error("No se puede eliminar la cuenta administradora.");
  }

  const actualizados = usuarios.filter((u) => u.id !== id);
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(actualizados));

  return true;
}
