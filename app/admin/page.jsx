"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { obtenerMascotas } from "../../data/mascotas.js";
import { obtenerSolicitudes } from "../../data/solicitudes.js";

export default function Admin() {
  const [mascotas, setMascotas] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);

  useEffect(() => {
    setMascotas(obtenerMascotas());
    setSolicitudes(obtenerSolicitudes());
  }, []);

  const disponibles = mascotas.filter(
    (mascota) => mascota.disponible
  ).length;

  const pendientes = solicitudes.filter(
    (solicitud) => solicitud.estado === "Pendiente"
  ).length;

  const aprobadas = solicitudes.filter(
    (solicitud) => solicitud.estado === "Aprobada"
  ).length;

  const resumen = [
    {
      titulo: "Mascotas",
      cantidad: mascotas.length,
      detalle: `${disponibles} disponibles para adopción`,
      icono: "bi-heart-fill",
      color: "card-primary",
      enlace: "/admin/mascotas",
    },
    {
      titulo: "Solicitudes",
      cantidad: solicitudes.length,
      detalle: `${pendientes} pendientes de revisión`,
      icono: "bi-file-earmark-text",
      color: "card-success",
      enlace: "/admin/solicitudes",
    },
    {
      titulo: "Adopciones aprobadas",
      cantidad: aprobadas,
      detalle: "Solicitudes aprobadas",
      icono: "bi-house-heart-fill",
      color: "card-success",
      enlace: "/admin/solicitudes",
    },
  ];

  const accesos = [
    {
      titulo: "Dashboard",
      descripcion: "Resumen general de Kiwi Ayuda.",
      icono: "bi-speedometer2",
      enlace: "/admin",
    },
    {
      titulo: "Mascotas",
      descripcion: "Registra, edita y administra las mascotas.",
      icono: "bi-heart",
      enlace: "/admin/mascotas",
    },
    {
      titulo: "Solicitudes",
      descripcion: "Revisa las solicitudes y actualiza sus estados.",
      icono: "bi-clipboard-check",
      enlace: "/admin/solicitudes",
    },
    {
      titulo: "Usuarios",
      descripcion: "Sección para administrar usuarios.",
      icono: "bi-people",
      enlace: "/admin/usuarios",
    },
    {
      titulo: "Reportes",
      descripcion: "Sección para consultar estadísticas y reportes.",
      icono: "bi-bar-chart-line",
      enlace: "/admin/reportes",
    },
    {
      titulo: "Principal",
      descripcion: "Volver a la página principal.",
      icono: "bi-house",
      enlace: "/",
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="mb-4">
        <h1 className="h3 mb-1">Dashboard</h1>
        <p className="text-muted mb-0">
          Resumen de las actividades de Kiwi Ayuda.
        </p>
      </div>

      <div className="row g-4 mb-4">
        {resumen.map((item) => (
          <div className="col-12 col-md-6 col-xl-4" key={item.titulo}>
            <Link href={item.enlace} className="admin-summary-link">
              <div className={`card text-white dashboard-card ${item.color}`}>
                <div className="card-body">
                  <div className="d-flex align-items-center gap-4">
                    <i className={`bi ${item.icono} dashboard-icon`} />
                    <div>
                      <h2 className="h5 mb-1">{item.titulo}</h2>
                      <p className="h3 mb-0">{item.cantidad}</p>
                    </div>
                  </div>
                  <p className="text-center mt-3 mb-0">{item.detalle}</p>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-4">
        {accesos.map((item) => (
          <div className="col" key={item.titulo}>
            <Link href={item.enlace} className="admin-access-link">
              <div className="card h-100 card-item">
                <div className="card-body text-center p-4">
                  <i className={`bi ${item.icono} card-icon`} />
                  <h2 className="h5 mt-3">{item.titulo}</h2>
                  <p className="mb-0">{item.descripcion}</p>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
