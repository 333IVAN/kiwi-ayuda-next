"use client";
import { useState, useRef, useEffect } from "react";
import { obtenerMascotas } from "../../data/mascotas.js";
import { agregarSolicitud } from "../../data/solicitudes.js";
import { useAuth } from "../../context/AuthContext.jsx";
import TarjetaMascota from "../../components/TarjetaMascotas.jsx";
import DatosPersonales, {
  validarRunChileno,
} from "../../components/DatosPersonales.jsx";
import Footer from "../../components/Footer.jsx";

function Mascotas() {
  const { usuario } = useAuth();
  const formularioRef = useRef(null);

  const [mascotas, setMascotas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [especieSeleccionada, setEspecieSeleccionada] = useState("Todas");
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState(null);
  const [motivoAdopcion, setMotivoAdopcion] = useState("");
  const [mensajeSolicitud, setMensajeSolicitud] = useState("");

  const obtenerDatosPersonales = () => {
    const rut = usuario?.rut ? String(usuario.rut) : "";
    const run = rut
      ? rut.includes("-")
        ? rut
        : `${rut}-${usuario?.dv || ""}`
      : "";

    return {
      run,
      fechaNacimiento: usuario?.fechaNacimiento || "",
      nombre: usuario?.pnombre || "",
      segundoNombre: usuario?.snombre || "",
      apellidoPaterno: usuario?.appaterno || "",
      apellidoMaterno: usuario?.apmaterno || "",
      correoSolicitante: usuario?.correo || "",
    };
  };

  const [datosPersonales, setDatosPersonales] = useState(
    obtenerDatosPersonales
  );

  useEffect(() => {
    setMascotas(obtenerMascotas());
  }, []);

  useEffect(() => {
    setDatosPersonales(obtenerDatosPersonales());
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

    return coincideNombre && coincideEspecie && mascota.disponible;
  });

  function manejarCambioPersonal(e) {
    const { name, value } = e.target;

    setDatosPersonales((datos) => ({
      ...datos,
      [name]: value,
    }));
  }

  function manejarSeleccionMascota(mascotaElegida) {
    setMascotaSeleccionada(mascotaElegida);
    setMensajeSolicitud("");
    setMotivoAdopcion("");
    setDatosPersonales(obtenerDatosPersonales());
  }

  function enviarSolicitud(e) {
    e.preventDefault();

    if (!validarRunChileno(datosPersonales.run)) {
      alert("Ingresa un RUN chileno válido.");
      return;
    }

    try {
      agregarSolicitud({
        mascotaId: mascotaSeleccionada.id,
        nombreMascota: mascotaSeleccionada.nombre,
        run: datosPersonales.run,
        fechaNacimiento: datosPersonales.fechaNacimiento,
        nombreSolicitante: datosPersonales.nombre,
        segundoNombre: datosPersonales.segundoNombre,
        apellidoPaterno: datosPersonales.apellidoPaterno,
        apellidoMaterno: datosPersonales.apellidoMaterno,
        correoSolicitante: datosPersonales.correoSolicitante,
        motivo: motivoAdopcion,
      });

      setMensajeSolicitud(
        `¡Solicitud enviada para ${mascotaSeleccionada.nombre}! Pronto nos pondremos en contacto contigo por ${datosPersonales.correoSolicitante}.`
      );

      setMascotaSeleccionada(null);
      setDatosPersonales(obtenerDatosPersonales());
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
          {mascotasFiltradas.map((mascota) => (
            <div className="col-12 col-md-6 col-lg-4" key={mascota.id}>
              <TarjetaMascota
                mascota={mascota}
                onAdoptar={manejarSeleccionMascota}
              />
            </div>
          ))}
        </div>

        {mascotasFiltradas.length === 0 && (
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
                <strong>{mascotaSeleccionada.nombre}</strong>. Completa los
                datos para enviar tu solicitud.
              </div>

              <h2 className="mb-3">
                Solicitud de adopción: {mascotaSeleccionada.nombre}
              </h2>

              <form onSubmit={enviarSolicitud}>
                <DatosPersonales
                  datos={datosPersonales}
                  onChange={manejarCambioPersonal}
                />

                <div className="mb-3">
                  <label htmlFor="motivoAdopcion" className="form-label">
                    Comentario de la solicitud de adopción
                  </label>
                  <textarea
                    id="motivoAdopcion"
                    className="form-control"
                    rows="3"
                    value={motivoAdopcion}
                    onChange={(e) => setMotivoAdopcion(e.target.value)}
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
