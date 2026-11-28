
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DatosPersonales from "../../../components/DatosPersonales.jsx";
import {
  obtenerUsuarios,
  registrarUsuario,
  actualizarUsuario,
  eliminarUsuario,
} from "../../../data/usuarios.js";

export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [pestana, setPestana] = useState("listado");
  const [pestanaDetalle, setPestanaDetalle] = useState("informacion");
  const [mensaje, setMensaje] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [formulario, setFormulario] = useState(null);
  const [mostrarFormularioNuevo, setMostrarFormularioNuevo] = useState(false);
  const [nuevoUsuario, setNuevoUsuario] = useState({
    run: "",
    fechaNacimiento: "",
    nombre: "",
    segundoNombre: "",
    apellidoPaterno: "",
    apellidoMaterno: "",
    correoSolicitante: "",
    contrasena: "",
    telefono: "",
    rol: "3",
  });

  useEffect(() => {
    setUsuarios(obtenerUsuarios());

    const volverAlListado = () => {
      setUsuarioSeleccionado(null);
      setFormulario(null);
      setMostrarFormularioNuevo(false);
      setPestanaDetalle("informacion");
      setMensaje("");
      setUsuarios(obtenerUsuarios());
    };

    window.addEventListener("admin-usuarios-listado", volverAlListado);

    return () => {
      window.removeEventListener("admin-usuarios-listado", volverAlListado);
    };
  }, []);

  const convertirFormulario = (usuario) => ({
    run: `${usuario.rut || ""}${usuario.dv ? `-${usuario.dv}` : ""}`,
    fechaNacimiento: usuario.fechaNacimiento || "",
    nombre: usuario.pnombre || "",
    segundoNombre: usuario.snombre || "",
    apellidoPaterno: usuario.appaterno || "",
    apellidoMaterno: usuario.apmaterno || "",
    correoSolicitante: usuario.correo || "",
  });

  const abrirDetalle = (usuario) => {
    setUsuarioSeleccionado(usuario);
    setFormulario(convertirFormulario(usuario));
    setPestanaDetalle("informacion");
    setMensaje("");
  };

  const volverAlListado = () => {
    setUsuarioSeleccionado(null);
    setFormulario(null);
    setPestanaDetalle("informacion");
    setMensaje("");
    setUsuarios(obtenerUsuarios());
  };

  const cambiarCampo = (e) => {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  };

  const cambiarCampoNuevo = (e) => {
    const { name, value } = e.target;

    setNuevoUsuario((actual) => ({
      ...actual,
      [name]: value,
    }));
  };

  const guardarCambios = (e) => {
    e.preventDefault();

    const datos = {
      ...formulario,
      correo: formulario.correoSolicitante,
    };

    try {
      const actualizado = actualizarUsuario(usuarioSeleccionado.id, datos);

      if (!actualizado) {
        setMensaje("No se pudieron guardar los cambios.");
        return;
      }

      setUsuarios(obtenerUsuarios());
      setUsuarioSeleccionado(actualizado);
      setFormulario(convertirFormulario(actualizado));
      setPestanaDetalle("informacion");
      setMensaje("Los datos del usuario se actualizaron correctamente.");
    } catch (error) {
      setMensaje(error.message || "Ocurrió un error al actualizar el usuario.");
    }
  };

  const guardarNuevoUsuario = (e) => {
    e.preventDefault();
    setMensaje("");

    if (nuevoUsuario.contrasena.length < 8) {
      setMensaje("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    try {
      registrarUsuario({
        pnombre: nuevoUsuario.nombre,
        snombre: nuevoUsuario.segundoNombre,
        appaterno: nuevoUsuario.apellidoPaterno,
        apmaterno: nuevoUsuario.apellidoMaterno,
        rutCompleto: nuevoUsuario.run,
        fechaNacimiento: nuevoUsuario.fechaNacimiento,
        correo: nuevoUsuario.correoSolicitante,
        contrasena: nuevoUsuario.contrasena,
        telefono: nuevoUsuario.telefono,
        rol: nuevoUsuario.rol,
      });

      setUsuarios(obtenerUsuarios());
      setNuevoUsuario({
        run: "",
        fechaNacimiento: "",
        nombre: "",
        segundoNombre: "",
        apellidoPaterno: "",
        apellidoMaterno: "",
        correoSolicitante: "",
        contrasena: "",
        telefono: "",
        rol: "3",
      });
      setMostrarFormularioNuevo(false);
      setMensaje("Usuario registrado correctamente.");
    } catch (error) {
      setMensaje(error.message || "No se pudo registrar el usuario.");
    }
  };

  const handleEliminar = (usuario) => {
    const confirmar = window.confirm(
      `¿Estás seguro de que quieres eliminar a ${usuario.pnombre} ${usuario.appaterno}?`
    );

    if (!confirmar) return;

    try {
      eliminarUsuario(usuario.id);
      setUsuarios(obtenerUsuarios());
      setUsuarioSeleccionado(null);
      setFormulario(null);
      setMensaje("Usuario eliminado correctamente.");
    } catch (error) {
      setMensaje(error.message || "No se pudo eliminar el usuario.");
    }
  };

  const usuariosFiltrados = usuarios.filter((usuario) => {
    const texto = [
      usuario.pnombre,
      usuario.snombre,
      usuario.appaterno,
      usuario.apmaterno,
      usuario.correo,
      usuario.rut,
      usuario.dv,
    ]
      .join(" ")
      .toLowerCase();

    return texto.includes(busqueda.toLowerCase());
  });

  const totalAdministradores = usuarios.filter((usuario) =>
    usuario.roles?.includes(1)
  ).length;

  const totalUsuarios = usuarios.filter((usuario) =>
    usuario.roles?.includes(3)
  ).length;

  const nombreCompleto = usuarioSeleccionado
    ? [
        usuarioSeleccionado.pnombre,
        usuarioSeleccionado.snombre,
        usuarioSeleccionado.appaterno,
        usuarioSeleccionado.apmaterno,
      ]
        .filter(Boolean)
        .join(" ")
    : "";

  if (usuarioSeleccionado && formulario) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex align-items-center gap-3 mb-4">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={volverAlListado}
            aria-label="Volver al listado"
            title="Volver al listado"
          >
            <i className="bi bi-arrow-left"></i>
          </button>

          <h2 className="mb-0">{nombreCompleto}</h2>
        </div>

        {mensaje && (
          <div className="alert alert-info" role="status">
            {mensaje}
          </div>
        )}

        <div className="d-flex flex-wrap gap-2 border-bottom mb-4">
          <button
            type="button"
            className={`btn rounded-0 ${
              pestanaDetalle === "informacion"
                ? "btn-primary"
                : "btn-outline-secondary border-0"
            }`}
            onClick={() => {
              setPestanaDetalle("informacion");
              setMensaje("");
            }}
          >
            Información
          </button>

          <button
            type="button"
            className={`btn rounded-0 ${
              pestanaDetalle === "editar"
                ? "btn-primary"
                : "btn-outline-secondary border-0"
            }`}
            onClick={() => {
              setFormulario(convertirFormulario(usuarioSeleccionado));
              setPestanaDetalle("editar");
              setMensaje("");
            }}
          >
            <i className="bi bi-pencil me-1"></i>
            Editar
          </button>
        </div>

        {pestanaDetalle === "informacion" ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h4 className="mb-4">Datos personales</h4>

              <p>
                <strong>RUN:</strong>{" "}
                {usuarioSeleccionado.rut}-{usuarioSeleccionado.dv}
              </p>

              <p>
                <strong>Nombre:</strong> {nombreCompleto}
              </p>

              <p>
                <strong>Correo:</strong>{" "}
                {usuarioSeleccionado.correo || "No registrado"}
              </p>

              <p>
                <strong>Teléfono:</strong>{" "}
                {usuarioSeleccionado.telefono || "No registrado"}
              </p>

              <p>
                <strong>Fecha de nacimiento:</strong>{" "}
                {usuarioSeleccionado.fechaNacimiento || "No registrada"}
              </p>

              <p>
                <strong>Tipo de cuenta:</strong>{" "}
                {usuarioSeleccionado.roles?.includes(1)
                  ? "Administrador"
                  : usuarioSeleccionado.roles?.includes(3)
                    ? "Usuario"
                    : "Sin rol asignado"}
              </p>

              <div className="d-flex flex-wrap gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setFormulario(convertirFormulario(usuarioSeleccionado));
                    setPestanaDetalle("editar");
                    setMensaje("");
                  }}
                >
                  <i className="bi bi-pencil me-2"></i>
                  Editar usuario
                </button>

                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => handleEliminar(usuarioSeleccionado)}
                >
                  <i className="bi bi-trash me-2"></i>
                  Eliminar usuario
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h4 className="mb-4">Editar datos personales</h4>

              <form onSubmit={guardarCambios}>
                <DatosPersonales
                  datos={formulario}
                  onChange={cambiarCampo}
                />

                <div className="d-flex flex-wrap gap-2 mt-4">
                  <button type="submit" className="btn btn-success">
                    <i className="bi bi-check-lg me-2"></i>
                    Guardar cambios
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setFormulario(convertirFormulario(usuarioSeleccionado));
                      setPestanaDetalle("informacion");
                      setMensaje("");
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="mb-1">Usuarios</h2>
          <p className="text-secondary mb-0">
            Administra las cuentas registradas en Kiwi Ayuda.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-success"
            onClick={() => {
              setMostrarFormularioNuevo(!mostrarFormularioNuevo);
              setMensaje("");
            }}
          >
            <i className="bi bi-person-plus me-2"></i>
            Nuevo usuario
          </button>

          <Link href="/" className="btn btn-outline-primary">
            <i className="bi bi-box-arrow-up-right me-2"></i>
            Ver página pública
          </Link>
        </div>
      </div>

      {mensaje && (
        <div className="alert alert-info" role="status">
          {mensaje}
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Total de cuentas</p>
              <h3 className="mb-0">{usuarios.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Usuarios</p>
              <h3 className="text-primary mb-0">{totalUsuarios}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Administradores</p>
              <h3 className="text-success mb-0">{totalAdministradores}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 border-bottom mb-4">
        <button
          type="button"
          className={`btn rounded-0 ${
            pestana === "listado"
              ? "btn-primary"
              : "btn-outline-secondary border-0"
          }`}
          onClick={() => setPestana("listado")}
        >
          Listado de usuarios
        </button>

        <button
          type="button"
          className={`btn rounded-0 ${
            pestana === "reportes"
              ? "btn-primary"
              : "btn-outline-secondary border-0"
          }`}
          onClick={() => setPestana("reportes")}
        >
          Reportes
        </button>
      </div>

      {pestana === "reportes" ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h4>Reporte de usuarios</h4>
            <p>Total de cuentas: {usuarios.length}</p>
            <p>Cuentas con rol de usuario: {totalUsuarios}</p>
            <p>Cuentas con rol de administrador: {totalAdministradores}</p>
          </div>
        </div>
      ) : (
        <>
          {mostrarFormularioNuevo && (
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body p-4">
                <h4 className="mb-4">Registrar usuario</h4>

                <form onSubmit={guardarNuevoUsuario}>
                  <DatosPersonales
                    datos={nuevoUsuario}
                    onChange={cambiarCampoNuevo}
                  />

                  <div className="row g-3 mt-1">
                    <div className="col-12 col-md-6">
                      <label className="form-label">Contraseña</label>
                      <input
                        type="password"
                        name="contrasena"
                        className="form-control"
                        value={nuevoUsuario.contrasena}
                        onChange={cambiarCampoNuevo}
                        minLength={8}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label">Teléfono</label>
                      <input
                        type="tel"
                        name="telefono"
                        className="form-control"
                        value={nuevoUsuario.telefono}
                        onChange={cambiarCampoNuevo}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label">Tipo de cuenta</label>
                      <select
                        name="rol"
                        className="form-select"
                        value={nuevoUsuario.rol}
                        onChange={cambiarCampoNuevo}
                        required
                      >
                        <option value="3">Usuario</option>
                        <option value="1">Administrador</option>
                      </select>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-2 mt-4">
                    <button type="submit" className="btn btn-success">
                      <i className="bi bi-check-lg me-2"></i>
                      Registrar usuario
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        setMostrarFormularioNuevo(false);
                        setMensaje("");
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="mb-3">
            <input
              type="search"
              className="form-control"
              placeholder="Buscar por nombre, RUN o correo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          {usuariosFiltrados.length === 0 ? (
            <div className="alert alert-light border">
              No se encontraron usuarios.
            </div>
          ) : (
            <div className="card border-0 shadow-sm">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Nombre</th>
                      <th>RUN</th>
                      <th>Correo</th>
                      <th>Teléfono</th>
                      <th>Tipo de cuenta</th>
                    </tr>
                  </thead>

                  <tbody>
                    {usuariosFiltrados.map((usuario) => (
                      <tr
                        key={usuario.id}
                        className="admin-mascota-fila"
                        tabIndex={0}
                        onClick={() => abrirDetalle(usuario)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            abrirDetalle(usuario);
                          }
                        }}
                      >
                        <td>
                          <strong>
                            {[
                              usuario.pnombre,
                              usuario.snombre,
                              usuario.appaterno,
                              usuario.apmaterno,
                            ]
                              .filter(Boolean)
                              .join(" ")}
                          </strong>
                        </td>

                        <td>
                          {usuario.rut}-{usuario.dv}
                        </td>

                        <td>{usuario.correo}</td>

                        <td>{usuario.telefono || "—"}</td>

                        <td>
                          <span
                            className={`badge ${
                              usuario.roles?.includes(1)
                                ? "bg-success"
                                : "bg-primary"
                            }`}
                          >
                            {usuario.roles?.includes(1)
                              ? "Administrador"
                              : usuario.roles?.includes(3)
                                ? "Usuario"
                                : "Sin rol"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
