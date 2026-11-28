"use client";

import { useState, useRef, useEffect } from "react";
import {
  obtenerMascotasBackend,
  obtenerPerfilUsuario,
} from "../../data/mascotas.js";
import { agregarSolicitud } from "../../data/solicitudes.js";
import { useAuth } from "../../context/AuthContext.jsx";
import TarjetaMascota from "../../components/TarjetaMascotas.jsx";
import Footer from "../../components/Footer.jsx";

function Mascotas() {
  const { usuario } = useAuth();
  const formularioRef = useRef(null);

  const [mascotas, setMascotas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [especieSeleccionada, setEspecieSeleccionada] = useState("Todas");
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState(null);
  const [motivoAdopcion, setMotivoAdopcion] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [perfil, setPerfil] = useState(null);
  const [mensajeSolicitud, setMensajeSolicitud] = useState("");
  const [cargando, setCargando] = useState(true);
  const [cargandoPerfil, setCargandoPerfil] = useState(true);
  const [errorMascotas, setErrorMascotas] = useState("");
  const [errorPerfil, setErrorPerfil] = useState("");

  useEffect(() => {
    async function cargarMascotas() {
      try {
        setCargando(true);
        setErrorMascotas("");

        const datos = await obtenerMascotasBackend();
        setMascotas(datos);
      } catch (error) {
        setErrorMascotas(error.message);
      } finally {
        setCargando(false);
      }
    }

    cargarMascotas();
  }, []);

  useEffect(() => {
    if (!usuario?.rut || !usuario?.token) {
      setCargandoPerfil(false);
      return;
    }

    async function cargarPerfil() {
      try {
        setCargandoPerfil(true);
        setErrorPerfil("");

        const datos = await obtenerPerfilUsuario(usuario.rut);

        setPerfil(datos);
      } catch (error) {
        setErrorPerfil(error.message);
      } finally {
        setCargandoPerfil(false);
      }
    }

    cargarPerfil();
  }, [usuario]);

  useEffect(() => {
    if (mascotaSeleccionada && formularioRef.current) {
      formularioRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [mascotaSeleccionada]);

  const mascotasFiltradas = mascotas.filter((mascota) => {
    const coincideNombre = mascota.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideEspecie =
      especieSeleccionada === "Todas" ||
      mascota.especie === especieSeleccionada;

    return coincideNombre && coincideEspecie;
  });

  function manejarSeleccionMascota(mascotaElegida) {
    setMascotaSeleccionada(mascotaElegida);
    setMensajeSolicitud("");
    setMotivoAdopcion("");
    setFechaNacimiento("");
  }

  async function enviarSolicitud(e) {
    e.preventDefault();

    if (!perfil?.id) {
      alert("No se pudieron obtener tus datos personales. Intenta nuevamente.");
      return;
    }

    if (!fechaNacimiento || !motivoAdopcion.trim()) {
      alert("Completa la fecha de nacimiento y el comentario.");
      return;
    }

    try {
      await agregarSolicitud(
        {
          mascotaId: mascotaSeleccionada.id,
          solicitanteId: perfil.id,
          fechaNacimiento,
          motivo: motivoAdopcion.trim(),
        },
        usuario.token
      );

      setMensajeSolicitud(
        `¡Solicitud enviada para ${mascotaSeleccionada.nombre}!`
      );

      setMascotaSeleccionada(null);
      setFechaNacimiento("");
      setMotivoAdopcion("");
    } catch (error) {
      alert(error.message || "No se pudo enviar la solicitud.");
    }
  }

  return (
    <>
      <main className="container py-5" id="mascotas">
        <div className="text-center mb-4">
          <h2 className="titulo-seccion">Mascotas en adopción</h2>
          <p className="text-muted">
            Conoce a nuestros amigos y encuentra a tu nuevo compañero.
          </p>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-7">
            <input
              type="text"
              className="form-control"
              placeholder="Buscar mascota por nombre..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-5">
            <select
              className="form-select"
              value={especieSeleccionada}
              onChange={(e) => setEspecieSeleccionada(e.target.value)}
            >
              <option value="Todas">Todas las especies</option>
              <option value="Perro">Perros</option>
              <option value="Gato">Gatos</option>
            </select>
          </div>
        </div>

        <div className="row g-4">
          {cargando && (
            <p className="text-center">Cargando mascotas...</p>
          )}

          {errorMascotas && (
            <p className="text-center text-danger">{errorMascotas}</p>
          )}

          {!cargando &&
            !errorMascotas &&
            mascotasFiltradas.map((mascota) => (
              <div className="col-12 col-md-6 col-lg-4" key={mascota.id}>
                <TarjetaMascota
                  mascota={mascota}
                  onAdoptar={manejarSeleccionMascota}
                />
              </div>
            ))}
        </div>

        {!cargando &&
          !errorMascotas &&
          mascotasFiltradas.length === 0 && (
            <p className="text-center mt-4">
              No hay mascotas disponibles que coincidan con tu búsqueda.
            </p>
          )}

        {mascotaSeleccionada && (
          <div
            ref={formularioRef}
            className="card shadow-sm mt-5 mx-auto"
            style={{
              maxWidth: "600px",
              scrollMarginTop: "24px",
            }}
          >
            <div className="card-body p-4">
              <div className="alert alert-info mb-3" role="status">
                <i className="bi bi-check-circle-fill me-2"></i>
                Has seleccionado adoptar a{" "}
                <strong>{mascotaSeleccionada.nombre}</strong>.
                Completa los siguientes datos.
              </div>

              <h2 className="mb-3">
                Solicitud de adopción: {mascotaSeleccionada.nombre}
              </h2>

              {cargandoPerfil && (
                <p className="text-muted">Cargando tus datos personales...</p>
              )}

              {errorPerfil && (
                <p className="text-danger">{errorPerfil}</p>
              )}

              {!cargandoPerfil && !perfil && (
                <p className="text-danger">
                  No fue posible recuperar tu perfil. No puedes enviar la
                  solicitud en este momento.
                </p>
              )}

              {!cargandoPerfil && perfil && (
                <form onSubmit={enviarSolicitud}>
                  <div className="mb-3">
                    <label htmlFor="fechaNacimiento" className="form-label">
                      Fecha de nacimiento *
                    </label>
                    <input
                      id="fechaNacimiento"
                      type="date"
                      className="form-control"
                      max={new Date().toLocaleDateString("en-CA")}
                      value={fechaNacimiento}
                      onChange={(e) => setFechaNacimiento(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="motivoAdopcion" className="form-label">
                      Comentario de adopción *
                    </label>
                    <textarea
                      id="motivoAdopcion"
                      className="form-control"
                      rows="3"
                      maxLength={1000}
                      value={motivoAdopcion}
                      onChange={(e) => setMotivoAdopcion(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary me-2">
                    Enviar solicitud
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMascotaSeleccionada(null)}
                  >
                    Cancelar
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {mensajeSolicitud && (
          <div className="alert alert-success mt-4" role="status">
            <i className="bi bi-check-circle-fill me-2"></i>
            {mensajeSolicitud}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

export default Mascotas;
