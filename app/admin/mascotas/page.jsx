"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  obtenerMascotasBackend,
  agregarMascota,
  actualizarMascota,
  eliminarMascota,
} from "../../../data/mascotas.js";

function obtenerTokenSesion() {
  try {
    const sesion = JSON.parse(localStorage.getItem("kiwi_sesion"));
    return sesion?.token || "";
  } catch {
    return "";
  }
}

function prepararFormulario(mascota = null) {
  return {
    nombre: mascota?.nombre || "",
    especie: mascota?.especie || "Perro",
    raza: mascota?.raza || "",
    peso: mascota?.peso ?? "",
    edad: mascota?.edad ?? "",
    coordinadorId: mascota?.coordinadorId ?? "",
  };
}

export default function AdminMascotas() {
  const [mascotas, setMascotas] = useState([]);
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState(null);
  const [pestana, setPestana] = useState("listado");
  const [pestanaDetalle, setPestanaDetalle] = useState("informacion");
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState("info");
  const [busqueda, setBusqueda] = useState("");
  const [filtroEspecie, setFiltroEspecie] = useState("Todas");
  const [formulario, setFormulario] = useState(null);
  const [creandoMascota, setCreandoMascota] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [token, setToken] = useState("");

  const mostrarMensaje = (texto, tipo = "info") => {
    setMensaje(texto);
    setTipoMensaje(tipo);
  };

  const cargarMascotas = async (tokenActual = token) => {
    try {
      const datos = await obtenerMascotasBackend(tokenActual);
      setMascotas(datos);
      return datos;
    } catch (error) {
      mostrarMensaje(error.message || "No se pudieron cargar las mascotas.", "danger");
      return null;
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    const tokenSesion = obtenerTokenSesion();
    setToken(tokenSesion);
    cargarMascotas(tokenSesion);

    const volverAlListado = () => {
      setMascotaSeleccionada(null);
      setFormulario(null);
      setCreandoMascota(false);
      setPestanaDetalle("informacion");
      cargarMascotas(tokenSesion);
    };

    window.addEventListener("admin-mascotas-listado", volverAlListado);

    return () => {
      window.removeEventListener("admin-mascotas-listado", volverAlListado);
    };
  }, []);

  const abrirDetalle = (mascota) => {
    setMascotaSeleccionada(mascota);
    setFormulario(prepararFormulario(mascota));
    setCreandoMascota(false);
    setPestanaDetalle("informacion");
    setMensaje("");
  };

  const abrirFormularioNuevaMascota = () => {
    setMascotaSeleccionada(null);
    setFormulario(prepararFormulario());
    setCreandoMascota(true);
    setPestanaDetalle("editar");
    setMensaje("");
  };

  const volverAlListado = () => {
    setMascotaSeleccionada(null);
    setFormulario(null);
    setCreandoMascota(false);
    setPestanaDetalle("informacion");
    setMensaje("");
    cargarMascotas();
  };

  const cambiarCampo = (e) => {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  };

  const prepararDatos = () => ({
    nombre: formulario.nombre.trim(),
    especie: formulario.especie,
    raza: formulario.raza.trim(),
    peso: Number(formulario.peso),
    edad: Number(formulario.edad),
    coordinadorId: Number(formulario.coordinadorId),
  });

  const validarFormulario = (datos) => {
    if (!datos.nombre) {
      mostrarMensaje("El nombre de la mascota es obligatorio.", "danger");
      return false;
    }

    if (!datos.especie) {
      mostrarMensaje("Debes seleccionar una especie.", "danger");
      return false;
    }

    if (!Number.isFinite(datos.peso) || datos.peso <= 0) {
      mostrarMensaje("Ingresa un peso válido mayor que cero.", "danger");
      return false;
    }

    if (!Number.isInteger(datos.edad) || datos.edad < 0) {
      mostrarMensaje("Ingresa una edad válida.", "danger");
      return false;
    }

    if (!Number.isInteger(datos.coordinadorId) || datos.coordinadorId <= 0) {
      mostrarMensaje("Ingresa un ID de coordinador válido.", "danger");
      return false;
    }

    return true;
  };

  const guardarCambios = async (e) => {
    e.preventDefault();

    const cambios = prepararDatos();

    if (!validarFormulario(cambios)) return;

    if (!token) {
      mostrarMensaje("No se encontró el token de sesión. Inicia sesión nuevamente.", "danger");
      return;
    }

    setGuardando(true);

    try {
      const actualizada = await actualizarMascota(
        mascotaSeleccionada.id,
        cambios,
        token
      );

      setMascotas((actuales) =>
        actuales.map((mascota) =>
          mascota.id === actualizada.id ? actualizada : mascota
        )
      );

      setMascotaSeleccionada(actualizada);
      setFormulario(prepararFormulario(actualizada));
      setPestanaDetalle("informacion");
      mostrarMensaje("Los datos de la mascota se actualizaron correctamente.", "success");
    } catch (error) {
      mostrarMensaje(error.message || "No se pudieron guardar los cambios.", "danger");
    } finally {
      setGuardando(false);
    }
  };

  const guardarNuevaMascota = async (e) => {
    e.preventDefault();

    const nuevaMascota = prepararDatos();

    if (!validarFormulario(nuevaMascota)) return;

    if (!token) {
      mostrarMensaje("No se encontró el token de sesión. Inicia sesión nuevamente.", "danger");
      return;
    }

    setGuardando(true);

    try {
      const creada = await agregarMascota(nuevaMascota, token);

      setMascotas((actuales) => [...actuales, creada]);
      setMascotaSeleccionada(null);
      setFormulario(null);
      setCreandoMascota(false);
      setPestanaDetalle("informacion");
      setPestana("listado");
      mostrarMensaje("La mascota se registró correctamente.", "success");
    } catch (error) {
      mostrarMensaje(error.message || "No se pudo registrar la mascota.", "danger");
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminacion = async () => {
    if (!mascotaSeleccionada) return;

    const confirmado = window.confirm(
      `¿Estás seguro de eliminar a ${mascotaSeleccionada.nombre}?`
    );

    if (!confirmado) return;

    if (!token) {
      mostrarMensaje("No se encontró el token de sesión. Inicia sesión nuevamente.", "danger");
      return;
    }

    setGuardando(true);

    try {
      await eliminarMascota(mascotaSeleccionada.id, token);

      setMascotas((actuales) =>
        actuales.filter((mascota) => mascota.id !== mascotaSeleccionada.id)
      );

      setMascotaSeleccionada(null);
      setFormulario(null);
      setPestanaDetalle("informacion");
      mostrarMensaje("La mascota se eliminó correctamente.", "success");
    } catch (error) {
      mostrarMensaje(error.message || "No se pudo eliminar la mascota.", "danger");
    } finally {
      setGuardando(false);
    }
  };

  const cancelarFormulario = () => {
    if (creandoMascota) {
      setCreandoMascota(false);
      setFormulario(null);
      setMascotaSeleccionada(null);
      setMensaje("");
    } else {
      setFormulario(prepararFormulario(mascotaSeleccionada));
      setPestanaDetalle("informacion");
      setMensaje("");
    }
  };

  const especies = [
    "Todas",
    ...new Set(mascotas.map((mascota) => mascota.especie).filter(Boolean)),
  ];

  const mascotasFiltradas = mascotas.filter((mascota) => {
    const coincideBusqueda = [
      mascota.nombre,
      mascota.especie,
      mascota.raza,
    ].some((dato) =>
      String(dato || "").toLowerCase().includes(busqueda.toLowerCase())
    );

    const coincideEspecie =
      filtroEspecie === "Todas" || mascota.especie === filtroEspecie;

    return coincideBusqueda && coincideEspecie;
  });

  const totalMascotas = mascotas.length;

  if (cargando) {
    return (
      <div className="container-fluid py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="text-secondary mt-3">Cargando mascotas desde el servidor...</p>
      </div>
    );
  }

  if ((mascotaSeleccionada || creandoMascota) && formulario) {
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

          <h2 className="mb-0">
            {creandoMascota ? "Registrar nueva mascota" : mascotaSeleccionada.nombre}
          </h2>
        </div>

        {mensaje && (
          <div className={`alert alert-${tipoMensaje}`} role="status">
            {mensaje}
          </div>
        )}

        {!creandoMascota && (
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
                setFormulario(prepararFormulario(mascotaSeleccionada));
                setPestanaDetalle("editar");
                setMensaje("");
              }}
            >
              <i className="bi bi-pencil me-1"></i>
              Editar
            </button>
          </div>
        )}

        {!creandoMascota && pestanaDetalle === "informacion" && (
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h3 className="mb-3">{mascotaSeleccionada.nombre}</h3>

              <p>
                <strong>ID:</strong> {mascotaSeleccionada.id}
              </p>

              <p>
                <strong>Especie:</strong> {mascotaSeleccionada.especie}
              </p>

              <p>
                <strong>Raza:</strong> {mascotaSeleccionada.raza || "No especificada"}
              </p>

              <p>
                <strong>Peso:</strong> {mascotaSeleccionada.peso} kg
              </p>

              <p>
                <strong>Edad:</strong>{" "}
                {mascotaSeleccionada.edad}{" "}
                {Number(mascotaSeleccionada.edad) === 1 ? "año" : "años"}
              </p>

              <p>
                <strong>ID del coordinador:</strong>{" "}
                {mascotaSeleccionada.coordinadorId}
              </p>

              <div className="d-flex flex-wrap gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setFormulario(prepararFormulario(mascotaSeleccionada));
                    setPestanaDetalle("editar");
                    setMensaje("");
                  }}
                >
                  <i className="bi bi-pencil me-2"></i>
                  Editar mascota
                </button>

                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={confirmarEliminacion}
                  disabled={guardando}
                >
                  <i className="bi bi-trash me-2"></i>
                  Eliminar mascota
                </button>
              </div>
            </div>
          </div>
        )}

        {(creandoMascota || pestanaDetalle === "editar") && (
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h4 className="mb-4">
                {creandoMascota
                  ? "Datos de la nueva mascota"
                  : "Editar información de la mascota"}
              </h4>

              <form onSubmit={creandoMascota ? guardarNuevaMascota : guardarCambios}>
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label" htmlFor="nombre">
                      Nombre
                    </label>
                    <input
                      id="nombre"
                      name="nombre"
                      type="text"
                      className="form-control"
                      value={formulario.nombre}
                      onChange={cambiarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label" htmlFor="especie">
                      Especie
                    </label>
                    <select
                      id="especie"
                      name="especie"
                      className="form-select"
                      value={formulario.especie}
                      onChange={cambiarCampo}
                      required
                    >
                      <option value="Perro">Perro</option>
                      <option value="Gato">Gato</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label" htmlFor="raza">
                      Raza
                    </label>
                    <input
                      id="raza"
                      name="raza"
                      type="text"
                      className="form-control"
                      value={formulario.raza}
                      onChange={cambiarCampo}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label" htmlFor="peso">
                      Peso (kg)
                    </label>
                    <input
                      id="peso"
                      name="peso"
                      type="number"
                      min="0.01"
                      step="0.01"
                      className="form-control"
                      value={formulario.peso}
                      onChange={cambiarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label" htmlFor="edad">
                      Edad (años)
                    </label>
                    <input
                      id="edad"
                      name="edad"
                      type="number"
                      min="0"
                      step="1"
                      className="form-control"
                      value={formulario.edad}
                      onChange={cambiarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label" htmlFor="coordinadorId">
                      ID del coordinador
                    </label>
                    <input
                      id="coordinadorId"
                      name="coordinadorId"
                      type="number"
                      min="1"
                      step="1"
                      className="form-control"
                      value={formulario.coordinadorId}
                      onChange={cambiarCampo}
                      required
                    />
                  </div>

                  <div className="col-12 d-flex flex-wrap gap-2 mt-4">
                    <button
                      type="submit"
                      className="btn btn-success"
                      disabled={guardando}
                    >
                      {guardando ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Guardando...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-lg me-2"></i>
                          {creandoMascota ? "Registrar mascota" : "Guardar cambios"}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={cancelarFormulario}
                      disabled={guardando}
                    >
                      Cancelar
                    </button>
                  </div>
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
          <h2 className="mb-1">Mascotas</h2>
          <p className="text-secondary mb-0">
            Administra las mascotas registradas en Kiwi Ayuda.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-success"
            onClick={abrirFormularioNuevaMascota}
          >
            <i className="bi bi-plus-lg me-2"></i>
            Agregar mascota
          </button>

          <Link href="/mascotas" className="btn btn-outline-primary">
            <i className="bi bi-box-arrow-up-right me-2"></i>
            Ver página pública
          </Link>
        </div>
      </div>

      {mensaje && (
        <div className={`alert alert-${tipoMensaje}`} role="status">
          {mensaje}
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Total de mascotas</p>
              <h3 className="mb-0">{totalMascotas}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Perros</p>
              <h3 className="mb-0">
                {mascotas.filter((m) => m.especie?.toLowerCase() === "perro").length}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Gatos</p>
              <h3 className="mb-0">
                {mascotas.filter((m) => m.especie?.toLowerCase() === "gato").length}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 border-bottom mb-4">
        <button
          type="button"
          className={`btn rounded-0 ${
            pestana === "listado" ? "btn-primary" : "btn-outline-secondary border-0"
          }`}
          onClick={() => setPestana("listado")}
        >
          Listado de mascotas
        </button>

        <button
          type="button"
          className={`btn rounded-0 ${
            pestana === "tarjetas" ? "btn-primary" : "btn-outline-secondary border-0"
          }`}
          onClick={() => setPestana("tarjetas")}
        >
          Formato tarjeta
        </button>

        <button
          type="button"
          className={`btn rounded-0 ${
            pestana === "reportes" ? "btn-primary" : "btn-outline-secondary border-0"
          }`}
          onClick={() => setPestana("reportes")}
        >
          Reportes
        </button>
      </div>

      {pestana === "reportes" ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h4>Reporte de mascotas</h4>
            <p>Total registradas: {totalMascotas}</p>
            <p>
              Perros:{" "}
              {mascotas.filter((m) => m.especie?.toLowerCase() === "perro").length}
            </p>
            <p>
              Gatos:{" "}
              {mascotas.filter((m) => m.especie?.toLowerCase() === "gato").length}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-3">
            <div className="col-12 col-md-8">
              <input
                type="search"
                className="form-control"
                placeholder="Buscar por nombre, especie o raza..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-4">
              <select
                className="form-select"
                value={filtroEspecie}
                onChange={(e) => setFiltroEspecie(e.target.value)}
              >
                {especies.map((especie) => (
                  <option key={especie} value={especie}>
                    {especie}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {mascotasFiltradas.length === 0 ? (
            <div className="alert alert-light border">
              No se encontraron mascotas.
            </div>
          ) : pestana === "tarjetas" ? (
            <div className="row g-3">
              {mascotasFiltradas.map((mascota) => (
                <div className="col-12 col-sm-6 col-xl-4" key={mascota.id}>
                  <button
                    type="button"
                    className="admin-mascota-tarjeta"
                    onClick={() => abrirDetalle(mascota)}
                  >
                    <div
                      className="d-flex align-items-center justify-content-center bg-light"
                      style={{ height: "160px" }}
                    >
                      <i className="bi bi-paw fs-1 text-secondary"></i>
                    </div>

                    <div className="card-body">
                      <h5>{mascota.nombre}</h5>
                      <p className="text-secondary mb-2">
                        {mascota.especie} · {mascota.raza || "Raza no especificada"}
                      </p>
                      <p className="mb-0">
                        {mascota.edad} años · {mascota.peso} kg
                      </p>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="card border-0 shadow-sm">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Especie</th>
                      <th>Raza</th>
                      <th>Edad</th>
                      <th>Peso</th>
                      <th>Coordinador</th>
                    </tr>
                  </thead>

                  <tbody>
                    {mascotasFiltradas.map((mascota) => (
                      <tr
                        key={mascota.id}
                        className="admin-mascota-fila"
                        tabIndex={0}
                        onClick={() => abrirDetalle(mascota)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            abrirDetalle(mascota);
                          }
                        }}
                      >
                        <td>{mascota.id}</td>
                        <td><strong>{mascota.nombre}</strong></td>
                        <td>{mascota.especie}</td>
                        <td>{mascota.raza || "—"}</td>
                        <td>{mascota.edad}</td>
                        <td>{mascota.peso} kg</td>
                        <td>{mascota.coordinadorId}</td>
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
