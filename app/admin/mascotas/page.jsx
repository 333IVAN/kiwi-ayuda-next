
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  obtenerMascotas,
  actualizarMascota,
  agregarMascota,
} from "../../../data/mascotas.js";

export default function AdminMascotas() {
  const [mascotas, setMascotas] = useState([]);
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState(null);
  const [pestana, setPestana] = useState("listado");
  const [pestanaDetalle, setPestanaDetalle] = useState("informacion");
  const [mensaje, setMensaje] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [filtroEspecie, setFiltroEspecie] = useState("Todas");
  const [formulario, setFormulario] = useState(null);
  const [creandoMascota, setCreandoMascota] = useState(false);

  useEffect(() => {
    const volverAlListado = () => {
      setMascotaSeleccionada(null);
      setFormulario(null);
      setCreandoMascota(false);
      setPestanaDetalle("informacion");
      setMensaje("");
      setMascotas(obtenerMascotas());
    };

    setMascotas(obtenerMascotas());

    window.addEventListener("admin-mascotas-listado", volverAlListado);

    return () => {
      window.removeEventListener("admin-mascotas-listado", volverAlListado);
    };
  }, []);

  const abrirDetalle = (mascota) => {
    setMascotaSeleccionada(mascota);
    setFormulario({
      nombre: mascota.nombre || "",
      especie: mascota.especie || "Perro",
      edad: mascota.edad ?? "",
      sexo: mascota.sexo || "",
      descripcion: mascota.descripcion || "",
      imagen: mascota.imagen || "",
      disponible: Boolean(mascota.disponible),
    });
    setCreandoMascota(false);
    setPestanaDetalle("informacion");
    setMensaje("");
  };

  const abrirFormularioNuevaMascota = () => {
    setMascotaSeleccionada(null);
    setFormulario({
      nombre: "",
      especie: "Perro",
      edad: "",
      sexo: "",
      descripcion: "",
      imagen: "",
      disponible: true,
    });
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
    setMascotas(obtenerMascotas());
  };

  const cambiarImagen = (e) => {
    const archivo = e.target.files[0];

    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      setMensaje("Selecciona un archivo de imagen válido.");
      e.target.value = "";
      return;
    }

    const lector = new FileReader();

    lector.onload = () => {
      setFormulario((actual) => ({
        ...actual,
        imagen: lector.result,
      }));
      setMensaje("");
    };

    lector.onerror = () => {
      setMensaje("No se pudo leer la imagen seleccionada.");
    };

    lector.readAsDataURL(archivo);
  };

  const cambiarCampo = (e) => {
    const { name, value, type, checked } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const guardarCambios = (e) => {
    e.preventDefault();

    const cambios = {
      ...formulario,
      nombre: formulario.nombre.trim(),
      edad: formulario.edad === "" ? "" : Number(formulario.edad),
      disponible: Boolean(formulario.disponible),
    };

    if (!cambios.nombre) {
      setMensaje("El nombre de la mascota es obligatorio.");
      return;
    }

    const actualizada = actualizarMascota(
      mascotaSeleccionada.id,
      cambios
    );

    if (!actualizada) {
      setMensaje("No se pudieron guardar los cambios.");
      return;
    }

    setMascotas(obtenerMascotas());
    setMascotaSeleccionada(actualizada);
    setFormulario({
      nombre: actualizada.nombre || "",
      especie: actualizada.especie || "Perro",
      edad: actualizada.edad ?? "",
      sexo: actualizada.sexo || "",
      descripcion: actualizada.descripcion || "",
      imagen: actualizada.imagen || "",
      disponible: Boolean(actualizada.disponible),
    });
    setPestanaDetalle("informacion");
    setMensaje("Los datos de la mascota se actualizaron correctamente.");
  };

  const guardarNuevaMascota = (e) => {
    e.preventDefault();

    const nuevaMascota = {
      ...formulario,
      nombre: formulario.nombre.trim(),
      edad: formulario.edad === "" ? "" : Number(formulario.edad),
      disponible: Boolean(formulario.disponible),
    };

    if (!nuevaMascota.nombre) {
      setMensaje("El nombre de la mascota es obligatorio.");
      return;
    }

    try {
      agregarMascota(nuevaMascota);

      setMascotas(obtenerMascotas());
      setMascotaSeleccionada(null);
      setFormulario(null);
      setCreandoMascota(false);
      setPestanaDetalle("informacion");
      setPestana("listado");
      setMensaje("La mascota se registró correctamente.");
    } catch (error) {
      setMensaje("Ocurrió un error al registrar la mascota.");
    }
  };

  const cancelarFormulario = () => {
    if (creandoMascota) {
      setCreandoMascota(false);
      setFormulario(null);
      setMascotaSeleccionada(null);
      setMensaje("");
    } else {
      setPestanaDetalle("informacion");
      setMensaje("");
    }
  };

  const especies = [
    "Todas",
    ...new Set(mascotas.map((m) => m.especie).filter(Boolean)),
  ];

  const mascotasFiltradas = mascotas.filter((mascota) => {
    const coincideBusqueda = [
      mascota.nombre,
      mascota.especie,
      mascota.sexo,
    ].some((dato) =>
      String(dato || "").toLowerCase().includes(busqueda.toLowerCase())
    );

    const coincideEspecie =
      filtroEspecie === "Todas" || mascota.especie === filtroEspecie;

    const coincideDisponibilidad =
      pestana === "disponibles"
        ? mascota.disponible
        : pestana === "no-disponibles"
          ? !mascota.disponible
          : true;

    return coincideBusqueda && coincideEspecie && coincideDisponibilidad;
  });

  const totalDisponibles = mascotas.filter((m) => m.disponible).length;
  const totalNoDisponibles = mascotas.length - totalDisponibles;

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
            {creandoMascota
              ? "Registrar nueva mascota"
              : mascotaSeleccionada.nombre}
          </h2>
        </div>

        {mensaje && (
          <div className="alert alert-info" role="status">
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
                setFormulario({
                  nombre: mascotaSeleccionada.nombre || "",
                  especie: mascotaSeleccionada.especie || "Perro",
                  edad: mascotaSeleccionada.edad ?? "",
                  sexo: mascotaSeleccionada.sexo || "",
                  descripcion: mascotaSeleccionada.descripcion || "",
                  imagen: mascotaSeleccionada.imagen || "",
                  disponible: Boolean(mascotaSeleccionada.disponible),
                });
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
              <div className="row g-4">
                <div className="col-12 col-md-5">
                  {mascotaSeleccionada.imagen ? (
                    <img
                      src={mascotaSeleccionada.imagen}
                      alt={mascotaSeleccionada.nombre}
                      className="admin-mascota-detalle-imagen"
                    />
                  ) : (
                    <div className="admin-mascota-detalle-imagen d-flex align-items-center justify-content-center">
                      <i className="bi bi-image fs-1 text-secondary"></i>
                    </div>
                  )}
                </div>

                <div className="col-12 col-md-7">
                  <h3 className="mb-3">{mascotaSeleccionada.nombre}</h3>

                  <p>
                    <strong>Especie:</strong>{" "}
                    {mascotaSeleccionada.especie || "No especificada"}
                  </p>

                  <p>
                    <strong>Edad:</strong>{" "}
                    {mascotaSeleccionada.edad !== "" &&
                    mascotaSeleccionada.edad != null
                      ? `${mascotaSeleccionada.edad} ${
                          Number(mascotaSeleccionada.edad) === 1
                            ? "año"
                            : "años"
                        }`
                      : "No especificada"}
                  </p>

                  <p>
                    <strong>Sexo:</strong>{" "}
                    {mascotaSeleccionada.sexo || "No especificado"}
                  </p>

                  <p>
                    <strong>Disponibilidad:</strong>{" "}
                    <span
                      className={`badge ${
                        mascotaSeleccionada.disponible
                          ? "bg-success"
                          : "bg-secondary"
                      }`}
                    >
                      {mascotaSeleccionada.disponible
                        ? "Disponible"
                        : "No disponible"}
                    </span>
                  </p>

                  <div className="mt-4">
                    <strong>Descripción</strong>
                    <p className="mt-2 mb-0">
                      {mascotaSeleccionada.descripcion ||
                        "Sin descripción registrada."}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary mt-4"
                    onClick={() => {
                      setFormulario({
                        nombre: mascotaSeleccionada.nombre || "",
                        especie: mascotaSeleccionada.especie || "Perro",
                        edad: mascotaSeleccionada.edad ?? "",
                        sexo: mascotaSeleccionada.sexo || "",
                        descripcion: mascotaSeleccionada.descripcion || "",
                        imagen: mascotaSeleccionada.imagen || "",
                        disponible: Boolean(mascotaSeleccionada.disponible),
                      });
                      setPestanaDetalle("editar");
                      setMensaje("");
                    }}
                  >
                    <i className="bi bi-pencil me-2"></i>
                    Editar mascota
                  </button>
                </div>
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

              <form
                onSubmit={
                  creandoMascota ? guardarNuevaMascota : guardarCambios
                }
              >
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
                    >
                      <option value="Perro">Perro</option>
                      <option value="Gato">Gato</option>
                      {!["Perro", "Gato"].includes(formulario.especie) &&
                        formulario.especie && (
                          <option value={formulario.especie}>
                            {formulario.especie}
                          </option>
                        )}
                    </select>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label" htmlFor="edad">
                      Edad
                    </label>
                    <input
                      id="edad"
                      name="edad"
                      type="number"
                      min="0"
                      className="form-control"
                      value={formulario.edad}
                      onChange={cambiarCampo}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label" htmlFor="sexo">
                      Sexo
                    </label>
                    <select
                      id="sexo"
                      name="sexo"
                      className="form-select"
                      value={formulario.sexo}
                      onChange={cambiarCampo}
                    >
                      <option value="">Sin especificar</option>
                      <option value="Macho">Macho</option>
                      <option value="Hembra">Hembra</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label" htmlFor="imagen">
                      Seleccionar imagen
                    </label>

                    <input
                      id="imagen"
                      name="imagen"
                      type="file"
                      accept="image/*"
                      className="form-control"
                      onChange={cambiarImagen}
                    />

                    <small className="text-secondary">
                      Selecciona una imagen desde tu computador.
                    </small>
                  </div>

                  {formulario.imagen && (
                    <div className="col-12">
                      <p className="form-label mb-2">Vista previa</p>

                      <img
                        src={formulario.imagen}
                        alt="Vista previa de la mascota"
                        className="admin-mascota-editar-imagen"
                      />

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger d-block mt-2"
                        onClick={() => {
                          setFormulario((actual) => ({
                            ...actual,
                            imagen: "",
                          }));
                          setMensaje("");
                        }}
                      >
                        <i className="bi bi-trash me-1"></i>
                        Quitar imagen
                      </button>
                    </div>
                  )}

                  <div className="col-12">
                    <label className="form-label" htmlFor="descripcion">
                      Descripción
                    </label>
                    <textarea
                      id="descripcion"
                      name="descripcion"
                      className="form-control"
                      rows="4"
                      value={formulario.descripcion}
                      onChange={cambiarCampo}
                    />
                  </div>

                  <div className="col-12">
                    <div className="form-check">
                      <input
                        id="disponible"
                        name="disponible"
                        type="checkbox"
                        className="form-check-input"
                        checked={formulario.disponible}
                        onChange={cambiarCampo}
                      />
                      <label
                        className="form-check-label"
                        htmlFor="disponible"
                      >
                        Mascota disponible para adopción
                      </label>
                    </div>
                  </div>

                  <div className="col-12 d-flex flex-wrap gap-2 mt-4">
                    <button type="submit" className="btn btn-success">
                      <i className="bi bi-check-lg me-2"></i>
                      {creandoMascota
                        ? "Registrar mascota"
                        : "Guardar cambios"}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={cancelarFormulario}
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
        <div className="alert alert-success" role="status">
          {mensaje}
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Total de mascotas</p>
              <h3 className="mb-0">{mascotas.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Disponibles</p>
              <h3 className="text-success mb-0">{totalDisponibles}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">No disponibles</p>
              <h3 className="text-secondary mb-0">{totalNoDisponibles}</h3>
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
          Listado de mascotas
        </button>

        <button
          type="button"
          className={`btn rounded-0 ${
            pestana === "disponibles"
              ? "btn-primary"
              : "btn-outline-secondary border-0"
          }`}
          onClick={() => setPestana("disponibles")}
        >
          Disponibles
        </button>

        <button
          type="button"
          className={`btn rounded-0 ${
            pestana === "no-disponibles"
              ? "btn-primary"
              : "btn-outline-secondary border-0"
          }`}
          onClick={() => setPestana("no-disponibles")}
        >
          No disponibles
        </button>

        <button
          type="button"
          className={`btn rounded-0 ${
            pestana === "tarjetas"
              ? "btn-primary"
              : "btn-outline-secondary border-0"
          }`}
          onClick={() => setPestana("tarjetas")}
        >
          Formato tarjeta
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
            <h4>Reporte de mascotas</h4>
            <p>Total registradas: {mascotas.length}</p>
            <p>Disponibles para adopción: {totalDisponibles}</p>
            <p>No disponibles: {totalNoDisponibles}</p>
          </div>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-3">
            <div className="col-12 col-md-8">
              <input
                type="search"
                className="form-control"
                placeholder="Buscar por nombre, especie o sexo..."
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
                    {mascota.imagen ? (
                      <img
                        src={mascota.imagen}
                        alt={mascota.nombre}
                        className="w-100"
                        style={{ height: "200px", objectFit: "cover" }}
                      />
                    ) : (
                      <div
                        className="d-flex align-items-center justify-content-center bg-light"
                        style={{ height: "200px" }}
                      >
                        <i className="bi bi-image fs-1 text-secondary"></i>
                      </div>
                    )}

                    <div className="card-body">
                      <h5>{mascota.nombre}</h5>
                      <p className="text-secondary mb-2">
                        {mascota.especie} ·{" "}
                        {mascota.edad ?? "Edad desconocida"}
                      </p>
                      <span
                        className={`badge ${
                          mascota.disponible ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {mascota.disponible
                          ? "Disponible"
                          : "No disponible"}
                      </span>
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
                      <th>Nombre</th>
                      <th>Especie</th>
                      <th>Edad</th>
                      <th>Sexo</th>
                      <th>Disponibilidad</th>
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
                        <td>
                          <strong>{mascota.nombre}</strong>
                        </td>
                        <td>{mascota.especie}</td>
                        <td>{mascota.edad ?? "—"}</td>
                        <td>{mascota.sexo || "—"}</td>
                        <td>
                          <span
                            className={`badge ${
                              mascota.disponible
                                ? "bg-success"
                                : "bg-secondary"
                            }`}
                          >
                            {mascota.disponible
                              ? "Disponible"
                              : "No disponible"}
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
