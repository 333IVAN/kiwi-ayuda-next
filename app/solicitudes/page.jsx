"use client";
import { useState } from "react";
import { useAuth, ROL_ADMIN } from "../../context/AuthContext.jsx";
import {
  obtenerSolicitudes,
  actualizarEstadoSolicitud,
  eliminarSolicitud,
} from "../../data/solicitudes.js";
import Footer from "../../components/Footer.jsx";

export default function Solicitudes() {
  const { usuario, tieneRol } = useAuth();

  const [solicitudes, setSolicitudes] = useState(() =>
    obtenerSolicitudes()
  );
  const [correoBusqueda, setCorreoBusqueda] = useState("");
  const [correoConsultado, setCorreoConsultado] = useState("");
  const [busquedaRealizada, setBusquedaRealizada] = useState(false);

  const esAdmin = tieneRol(ROL_ADMIN);

  const correoUsuario = (
    usuario?.correo || usuario?.correoSolicitante || ""
  )
    .trim()
    .toLowerCase();

  const solicitudesVisibles = usuario
    ? esAdmin
      ? solicitudes
      : solicitudes.filter(
          (solicitud) =>
            solicitud.correoSolicitante?.trim().toLowerCase() ===
            correoUsuario
        )
    : busquedaRealizada
      ? solicitudes.filter(
          (solicitud) =>
            solicitud.correoSolicitante?.trim().toLowerCase() ===
            correoConsultado
        )
      : [];

  function buscarSolicitudes(e) {
    e.preventDefault();
    setCorreoConsultado(correoBusqueda.trim().toLowerCase());
    setBusquedaRealizada(true);
  }

  function cambiarEstado(id, nuevoEstado) {
    actualizarEstadoSolicitud(id, nuevoEstado);
    setSolicitudes(obtenerSolicitudes());
  }

  function handleEliminar(id) {
    const confirmar = window.confirm(
      "¿Estás seguro de que quieres eliminar esta solicitud?"
    );

    if (!confirmar) return;

    eliminarSolicitud(id);
    setSolicitudes(obtenerSolicitudes());
  }

  return (
    <>
      <main className="container py-5">
        <div className="text-center mb-4">
          <h1>Solicitudes de adopción</h1>
          <p className="text-muted">
            {usuario
              ? "Consulta las solicitudes asociadas a tu cuenta."
              : "Busca tus solicitudes utilizando el correo con el que las registraste."}
          </p>
        </div>

        {!usuario && (
          <form
            onSubmit={buscarSolicitudes}
            className="card card-body shadow-sm mb-4 mx-auto"
            style={{ maxWidth: "550px" }}
          >
            <label htmlFor="correoBusqueda" className="form-label">
              Correo electrónico
            </label>

            <div className="input-group">
              <input
                id="correoBusqueda"
                type="email"
                className="form-control"
                placeholder="ejemplo@correo.cl"
                value={correoBusqueda}
                onChange={(e) => setCorreoBusqueda(e.target.value)}
                required
              />

              <button type="submit" className="btn btn-success">
                <i className="bi bi-search me-2"></i>
                Buscar
              </button>
            </div>
          </form>
        )}

        {solicitudesVisibles.length === 0 ? (
          <div className="alert alert-info text-center">
            {!usuario && !busquedaRealizada
              ? "Ingresa tu correo para consultar tus solicitudes."
              : "No se encontraron solicitudes para esta cuenta o correo."}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-hover align-middle">
              <thead>
                <tr>
                  <th>Mascota</th>
                  <th>Solicitante</th>
                  <th>Correo</th>
                  <th>Motivo</th>
                  <th>Estado</th>
                  {esAdmin && <th>Acciones</th>}
                </tr>
              </thead>

              <tbody>
                {solicitudesVisibles.map((solicitud) => (
                  <tr key={solicitud.id}>
                    <td>{solicitud.nombreMascota}</td>
                    <td>{solicitud.nombreSolicitante}</td>
                    <td>{solicitud.correoSolicitante}</td>
                    <td>{solicitud.motivo}</td>
                    <td>
                      {esAdmin ? (
                        <select
                          className="form-select"
                          value={solicitud.estado}
                          onChange={(e) =>
                            cambiarEstado(solicitud.id, e.target.value)
                          }
                          aria-label={`Estado de solicitud de ${solicitud.nombreSolicitante}`}
                        >
                          <option value="Pendiente">Pendiente</option>
                          <option value="Aprobada">Aprobada</option>
                          <option value="Rechazada">Rechazada</option>
                        </select>
                      ) : (
                        <span
                          className={`badge ${
                            solicitud.estado === "Aprobada"
                              ? "text-bg-success"
                              : solicitud.estado === "Rechazada"
                                ? "text-bg-danger"
                                : "text-bg-warning"
                          }`}
                        >
                          {solicitud.estado}
                        </span>
                      )}
                    </td>

                    {esAdmin && (
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleEliminar(solicitud.id)}
                        >
                          Eliminar
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
