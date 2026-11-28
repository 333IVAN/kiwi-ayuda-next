"use client";
import { useEffect, useState } from "react";
import {
  obtenerSolicitudes,
  actualizarEstadoSolicitud,
  eliminarSolicitud,
} from "../../../data/solicitudes.js";

const ESTADOS = [
  "Pendiente",
  "Contactado/a",
  "Aprobada",
  "Rechazada",
  "Cancelada",
  "Terminada",
];

export default function AdminSolicitudes() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    setSolicitudes(obtenerSolicitudes());
  }, []);

  const actualizarListado = (idSeleccionado = null) => {
    const actualizadas = obtenerSolicitudes();
    setSolicitudes(actualizadas);

    if (idSeleccionado !== null) {
      const actual = actualizadas.find(
        (solicitud) => solicitud.id === idSeleccionado
      );

      setSolicitudSeleccionada(actual || null);
    }
  };

  const cambiarEstado = (id, nuevoEstado) => {
    try {
      const actualizada = actualizarEstadoSolicitud(id, nuevoEstado);

      if (actualizada === false) {
        setMensaje("No se pudo actualizar el estado de la solicitud.");
        return;
      }

      actualizarListado(
        solicitudSeleccionada?.id === id ? id : null
      );
      setMensaje("Estado de la solicitud actualizado correctamente.");
    } catch (error) {
      setMensaje(
        error.message || "No se pudo actualizar el estado de la solicitud."
      );
    }
  };

  const handleEliminar = (id) => {
    const confirmar = window.confirm(
      "¿Estás seguro de que quieres eliminar esta solicitud?"
    );

    if (!confirmar) return;

    try {
      eliminarSolicitud(id);
      setSolicitudSeleccionada(null);
      setSolicitudes(obtenerSolicitudes());
      setMensaje("Solicitud eliminada correctamente.");
    } catch (error) {
      setMensaje(error.message || "No se pudo eliminar la solicitud.");
    }
  };

  const contactarSolicitante = (solicitud) => {
    const correo = solicitud.correoSolicitante?.trim();

    if (!correo) {
      setMensaje("Esta solicitud no tiene un correo registrado.");
      return;
    }

    const asunto = `Solicitud de adopción: ${
      solicitud.nombreMascota || "Mascota"
    }`;

    const cuerpo = `Hola ${solicitud.nombreSolicitante || ""}:

Te contactamos desde Kiwi Ayuda en relación con tu solicitud de adopción de ${
      solicitud.nombreMascota || "una mascota"
    }.

Estado actual de la solicitud: ${solicitud.estado || "Pendiente"}.

Saludos,
Equipo Kiwi Ayuda`;

    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      correo
    )}&su=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const solicitudesFiltradas = solicitudes.filter((solicitud) => {
    const texto = [
      solicitud.nombreMascota,
      solicitud.nombreSolicitante,
      solicitud.correoSolicitante,
      solicitud.motivo,
    ]
      .join(" ")
      .toLowerCase();

    const coincideBusqueda = texto.includes(busqueda.toLowerCase());

    const coincideEstado =
      filtroEstado === "Todos" ||
      (solicitud.estado || "Pendiente") === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  const totalPendientes = solicitudes.filter(
    (solicitud) => (solicitud.estado || "Pendiente") === "Pendiente"
  ).length;

  const totalContactados = solicitudes.filter(
    (solicitud) => solicitud.estado === "Contactado/a"
  ).length;

  const totalAprobadas = solicitudes.filter(
    (solicitud) => solicitud.estado === "Aprobada"
  ).length;

  const obtenerClaseEstado = (estado) => {
    switch (estado) {
      case "Aprobada":
        return "bg-success";
      case "Rechazada":
      case "Cancelada":
        return "bg-danger";
      case "Contactado/a":
        return "bg-info text-dark";
      case "Terminada":
        return "bg-secondary";
      default:
        return "bg-warning text-dark";
    }
  };

  return (
    <div className="container-fluid py-4">
      <div className="mb-4">
        <h2 className="mb-1">Solicitudes de adopción</h2>
        <p className="text-secondary mb-0">
          Revisa las solicitudes, contacta a los solicitantes y administra sus
          estados.
        </p>
      </div>

      {mensaje && (
        <div
          className="alert alert-info alert-dismissible fade show"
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
              <p className="text-secondary mb-1">Contactados</p>
              <h3 className="text-info mb-0">{totalContactados}</h3>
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
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-8">
          <input
            type="search"
            className="form-control"
            placeholder="Buscar por mascota, solicitante, correo o motivo..."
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

      {solicitudesFiltradas.length === 0 ? (
        <div className="alert alert-light border">
          {solicitudes.length === 0
            ? "Todavía no hay solicitudes de adopción registradas."
            : "No se encontraron solicitudes con esos filtros."}
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Mascota</th>
                  <th>Solicitante</th>
                  <th>Correo</th>
                  <th>Motivo</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {solicitudesFiltradas.map((solicitud) => (
                  <tr key={solicitud.id}>
                    <td>
                      <strong>
                        {solicitud.nombreMascota || "Sin nombre"}
                      </strong>
                    </td>

                    <td>
                      {solicitud.nombreSolicitante || "No especificado"}
                    </td>

                    <td>
                      {solicitud.correoSolicitante ? (
                        <a href={`mailto:${solicitud.correoSolicitante}`}>
                          {solicitud.correoSolicitante}
                        </a>
                      ) : (
                        <span className="text-secondary">Sin correo</span>
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="btn btn-link p-0 text-start text-decoration-none"
                        onClick={() => setSolicitudSeleccionada(solicitud)}
                      >
                        Ver motivo
                      </button>
                    </td>

                    <td>
                      <div className="d-flex flex-column align-items-start gap-2">
                        <span
                          className={`badge ${obtenerClaseEstado(
                            solicitud.estado || "Pendiente"
                          )}`}
                        >
                          {solicitud.estado || "Pendiente"}
                        </span>

                        <select
                          className="form-select form-select-sm"
                          value={solicitud.estado || "Pendiente"}
                          onChange={(e) =>
                            cambiarEstado(solicitud.id, e.target.value)
                          }
                          aria-label={`Cambiar estado de la solicitud de ${
                            solicitud.nombreSolicitante || "solicitante"
                          }`}
                        >
                          {!ESTADOS.includes(solicitud.estado) &&
                            solicitud.estado && (
                              <option value={solicitud.estado}>
                                {solicitud.estado}
                              </option>
                            )}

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
                          onClick={() => contactarSolicitante(solicitud)}
                          disabled={!solicitud.correoSolicitante}
                          title="Contactar por correo"
                        >
                          <i className="bi bi-envelope me-1"></i>
                          Contactar
                        </button>

                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleEliminar(solicitud.id)}
                        >
                          <i className="bi bi-trash me-1"></i>
                          Eliminar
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

      {solicitudSeleccionada && (
        <div
          className="modal d-block"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="motivoSolicitudTitulo"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSolicitudSeleccionada(null);
            }
          }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title" id="motivoSolicitudTitulo">
                  Motivo de la solicitud
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar"
                  onClick={() => setSolicitudSeleccionada(null)}
                />
              </div>

              <div className="modal-body">
                <p>
                  <strong>Mascota:</strong>{" "}
                  {solicitudSeleccionada.nombreMascota || "No especificada"}
                </p>

                <p>
                  <strong>Solicitante:</strong>{" "}
                  {solicitudSeleccionada.nombreSolicitante || "No especificado"}
                </p>

                <p className="mb-0">
                  <strong>Motivo:</strong>
                </p>

                <p className="mt-2" style={{ whiteSpace: "pre-wrap" }}>
                  {solicitudSeleccionada.motivo || "No se registró un motivo."}
                </p>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setSolicitudSeleccionada(null)}
                >
                  Cerrar
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!solicitudSeleccionada.correoSolicitante}
                  onClick={() => contactarSolicitante(solicitudSeleccionada)}
                >
                  <i className="bi bi-envelope me-2"></i>
                  Contactar solicitante
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
