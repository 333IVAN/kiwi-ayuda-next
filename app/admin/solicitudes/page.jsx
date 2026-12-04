"use client";

import { useEffect, useState } from "react";
import {
  obtenerSolicitudes,
  agregarSolicitud,
  actualizarSolicitud,
  actualizarEstadoSolicitud,
  eliminarSolicitud,
} from "../../../data/solicitudes.js";

const ESTADOS = ["Pendiente", "Aprobada", "Rechazada"];

const FORMULARIO_INICIAL = {
  mascotaId: "",
  solicitanteId: "",
  motivo: "",
  fechaNacimiento: "",
};

function obtenerSesion() {
  try {
    const sesion = localStorage.getItem("kiwi_sesion");
    return sesion ? JSON.parse(sesion) : null;
  } catch {
    return null;
  }
}

export default function AdminSolicitudes() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [token, setToken] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState("info");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [solicitudId, setSolicitudId] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);

  useEffect(() => {
    const sesion = obtenerSesion();

    if (!sesion?.token) {
      setMensaje("No se encontró una sesión válida. Inicia sesión nuevamente.");
      setTipoMensaje("danger");
      setCargando(false);
      return;
    }

    setToken(sesion.token);
  }, []);

  useEffect(() => {
    if (!token) return;

    cargarSolicitudes();
  }, [token]);

  const cargarSolicitudes = async () => {
    try {
      setCargando(true);

      const datos = await obtenerSolicitudes(token);

      setSolicitudes(datos);
    } catch (error) {
      setMensaje(error.message || "No se pudieron cargar las solicitudes.");
      setTipoMensaje("danger");
    } finally {
      setCargando(false);
    }
  };

  const mostrarMensaje = (texto, tipo = "info") => {
    setMensaje(texto);
    setTipoMensaje(tipo);
  };

  const abrirCrear = () => {
    setModoEdicion(false);
    setSolicitudId(null);
    setFormulario(FORMULARIO_INICIAL);
    setModalAbierto(true);
  };

  const abrirEditar = (solicitud) => {
    setModoEdicion(true);
    setSolicitudId(solicitud.id);

    setFormulario({
      mascotaId: String(solicitud.mascotaId ?? ""),
      solicitanteId: String(solicitud.solicitanteId ?? ""),
      motivo: solicitud.motivo ?? "",
      fechaNacimiento: solicitud.fechaNacimiento ?? "",
    });

    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (guardando) return;

    setModalAbierto(false);
    setModoEdicion(false);
    setSolicitudId(null);
    setFormulario(FORMULARIO_INICIAL);
  };

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  };

  const guardarSolicitud = async (e) => {
    e.preventDefault();

    const mascotaId = Number(formulario.mascotaId);
    const solicitanteId = Number(formulario.solicitanteId);

    if (
      !Number.isInteger(mascotaId) ||
      mascotaId <= 0 ||
      !Number.isInteger(solicitanteId) ||
      solicitanteId <= 0
    ) {
      mostrarMensaje("Ingresa identificadores válidos para la mascota y el solicitante.", "danger");
      return;
    }

    if (!formulario.motivo.trim()) {
      mostrarMensaje("El motivo de la solicitud es obligatorio.", "danger");
      return;
    }

    if (!modoEdicion && !formulario.fechaNacimiento) {
      mostrarMensaje("La fecha de nacimiento es obligatoria.", "danger");
      return;
    }

    const datosSolicitud = {
      mascotaId,
      solicitanteId,
      motivo: formulario.motivo.trim(),
    };

    if (!modoEdicion) {
      datosSolicitud.fechaNacimiento = formulario.fechaNacimiento;
    }

    try {
      setGuardando(true);

      if (modoEdicion) {
        await actualizarSolicitud(solicitudId, datosSolicitud, token);
        mostrarMensaje("Solicitud actualizada correctamente.", "success");
      } else {
        await agregarSolicitud(datosSolicitud, token);
        mostrarMensaje("Solicitud creada correctamente.", "success");
      }

      cerrarModal();
      await cargarSolicitudes();
    } catch (error) {
      mostrarMensaje(
        error.message || "No se pudo guardar la solicitud.",
        "danger"
      );
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      await actualizarEstadoSolicitud(id, nuevoEstado, token);
      mostrarMensaje("Estado actualizado correctamente.", "success");
      await cargarSolicitudes();
    } catch (error) {
      mostrarMensaje(
        error.message || "No se pudo actualizar el estado.",
        "danger"
      );
    }
  };

  const handleEliminar = async (id) => {
    const confirmar = window.confirm(
      "¿Estás seguro de que quieres eliminar esta solicitud?"
    );

    if (!confirmar) return;

    try {
      await eliminarSolicitud(id, token);
      mostrarMensaje("Solicitud eliminada correctamente.", "success");
      await cargarSolicitudes();
    } catch (error) {
      mostrarMensaje(
        error.message || "No se pudo eliminar la solicitud.",
        "danger"
      );
    }
  };

  const solicitudesFiltradas = solicitudes.filter((solicitud) => {
    const texto = [
      solicitud.id,
      solicitud.mascotaId,
      solicitud.solicitanteId,
      solicitud.motivo,
      solicitud.estado,
    ]
      .join(" ")
      .toLowerCase();

    const coincideBusqueda = texto.includes(busqueda.toLowerCase());

    const coincideEstado =
      filtroEstado === "Todos" || solicitud.estado === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  const totalPendientes = solicitudes.filter(
    (solicitud) => solicitud.estado === "Pendiente"
  ).length;

  const totalAprobadas = solicitudes.filter(
    (solicitud) => solicitud.estado === "Aprobada"
  ).length;

  const totalRechazadas = solicitudes.filter(
    (solicitud) => solicitud.estado === "Rechazada"
  ).length;

  const obtenerClaseEstado = (estado) => {
    switch (estado) {
      case "Aprobada":
        return "bg-success";
      case "Rechazada":
        return "bg-danger";
      default:
        return "bg-warning text-dark";
    }
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="mb-1">Solicitudes de adopción</h2>
          <p className="text-secondary mb-0">
            Administra las solicitudes registradas en Kiwi Ayuda.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={abrirCrear}
          disabled={!token}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Nueva solicitud
        </button>
      </div>

      {mensaje && (
        <div
          className={`alert alert-${tipoMensaje} alert-dismissible fade show`}
          role="status"
        >
          {mensaje}
          <button
            type="button"
            className="btn-close"
            aria-label="Cerrar mensaje"
            onClick={() => setMensaje("")}
          />
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Total de solicitudes</p>
              <h3 className="mb-0">{solicitudes.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Pendientes</p>
              <h3 className="text-warning mb-0">{totalPendientes}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Aprobadas</p>
              <h3 className="text-success mb-0">{totalAprobadas}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Rechazadas</p>
              <h3 className="text-danger mb-0">{totalRechazadas}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-8">
          <input
            type="search"
            className="form-control"
            placeholder="Buscar por ID, mascota, solicitante o motivo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="col-12 col-md-4">
          <select
            className="form-select"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            aria-label="Filtrar solicitudes por estado"
          >
            <option value="Todos">Todos los estados</option>
            {ESTADOS.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
        </div>
      </div>

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="text-secondary mt-2">Cargando solicitudes...</p>
        </div>
      ) : solicitudesFiltradas.length === 0 ? (
        <div className="alert alert-light border">
          {solicitudes.length === 0
            ? "Todavía no hay solicitudes registradas."
            : "No se encontraron solicitudes con esos filtros."}
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>ID Mascota</th>
                  <th>ID Solicitante</th>
                  <th>Fecha solicitud</th>
                  <th>Motivo</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {solicitudesFiltradas.map((solicitud) => (
                  <tr key={solicitud.id}>
                    <td>{solicitud.id}</td>
                    <td>{solicitud.mascotaId}</td>
                    <td>{solicitud.solicitanteId}</td>
                    <td>
                      {solicitud.fechaSolicitud
                        ? new Date(solicitud.fechaSolicitud).toLocaleString("es-CL")
                        : "Sin fecha"}
                    </td>
                    <td>
                      <span
                        className="d-inline-block text-truncate"
                        style={{ maxWidth: "220px" }}
                        title={solicitud.motivo}
                      >
                        {solicitud.motivo}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex flex-column align-items-start gap-2">
                        <span
                          className={`badge ${obtenerClaseEstado(
                            solicitud.estado
                          )}`}
                        >
                          {solicitud.estado}
                        </span>

                        <select
                          className="form-select form-select-sm"
                          value={solicitud.estado}
                          onChange={(e) =>
                            cambiarEstado(solicitud.id, e.target.value)
                          }
                          aria-label={`Cambiar estado de solicitud ${solicitud.id}`}
                        >
                          {ESTADOS.map((estado) => (
                            <option key={estado} value={estado}>
                              {estado}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => abrirEditar(solicitud)}
                          title="Editar solicitud"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleEliminar(solicitud.id)}
                          title="Eliminar solicitud"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalAbierto && (
        <div
          className="modal d-block"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) cerrarModal();
          }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={guardarSolicitud}>
                <div className="modal-header">
                  <h5 className="modal-title">
                    {modoEdicion ? "Editar solicitud" : "Nueva solicitud"}
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Cerrar"
                    onClick={cerrarModal}
                    disabled={guardando}
                  />
                </div>

                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label" htmlFor="mascotaId">
                      ID de mascota
                    </label>
                    <input
                      id="mascotaId"
                      name="mascotaId"
                      type="number"
                      min="1"
                      className="form-control"
                      value={formulario.mascotaId}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label" htmlFor="solicitanteId">
                      ID de solicitante
                    </label>
                    <input
                      id="solicitanteId"
                      name="solicitanteId"
                      type="number"
                      min="1"
                      className="form-control"
                      value={formulario.solicitanteId}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

                  {!modoEdicion && (
                    <div className="mb-3">
                      <label className="form-label" htmlFor="fechaNacimiento">
                        Fecha de nacimiento del solicitante
                      </label>
                      <input
                        id="fechaNacimiento"
                        name="fechaNacimiento"
                        type="date"
                        className="form-control"
                        value={formulario.fechaNacimiento}
                        onChange={manejarCambio}
                        required
                      />
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label" htmlFor="motivo">
                      Motivo de la solicitud
                    </label>
                    <textarea
                      id="motivo"
                      name="motivo"
                      className="form-control"
                      rows="4"
                      maxLength="1000"
                      value={formulario.motivo}
                      onChange={manejarCambio}
                      required
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={cerrarModal}
                    disabled={guardando}
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={guardando}
                  >
                    {guardando ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Guardando...
                      </>
                    ) : modoEdicion ? (
                      "Guardar cambios"
                    ) : (
                      "Crear solicitud"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
