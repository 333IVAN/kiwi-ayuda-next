
"use client";

import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

export default function AdminReportes() {
  const chartsRef = useRef([]);

  const reportes = [
    {
      titulo: "Solicitudes mensuales",
      descripcion: "Cantidad de solicitudes de adopción recibidas durante el primer semestre.",
      tipo: "bar",
      etiquetas: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio"],
      datasets: [{
        label: "Solicitudes",
        data: [18, 25, 20, 32, 28, 40],
        backgroundColor: "rgba(54, 162, 235, 0.6)",
        borderColor: "rgba(54, 162, 235, 1)",
        borderWidth: 1
      }]
    },
    {
      titulo: "Crecimiento de usuarios",
      descripcion: "Evolución del número de usuarios registrados en la plataforma.",
      tipo: "line",
      etiquetas: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio"],
      datasets: [{
        label: "Usuarios nuevos",
        data: [12, 20, 35, 48, 65, 82],
        borderColor: "rgba(75, 192, 192, 1)",
        backgroundColor: "rgba(75, 192, 192, 0.2)",
        tension: 0.3
      }]
    },
    {
      titulo: "Estado de las solicitudes",
      descripcion: "Distribución de solicitudes pendientes, aprobadas y rechazadas.",
      tipo: "pie",
      etiquetas: ["Pendientes", "Aprobadas", "Rechazadas"],
      datasets: [{
        data: [35, 50, 15],
        backgroundColor: ["#ffc107", "#198754", "#dc3545"]
      }]
    },
    {
      titulo: "Actividad de la fundación",
      descripcion: "Comparación ilustrativa de distintas áreas de actividad.",
      tipo: "radar",
      etiquetas: ["Adopciones", "Donaciones", "Eventos", "Voluntarios", "Difusión"],
      datasets: [{
        label: "Actividad",
        data: [80, 65, 55, 75, 90],
        backgroundColor: "rgba(153, 102, 255, 0.2)",
        borderColor: "rgba(153, 102, 255, 1)",
        borderWidth: 2
      }]
    },
    {
      titulo: "Tipos de mascotas",
      descripcion: "Distribución de mascotas registradas por especie.",
      tipo: "doughnut",
      etiquetas: ["Perros", "Gatos", "Otros"],
      datasets: [{
        data: [55, 38, 7],
        backgroundColor: ["#0d6efd", "#fd7e14", "#20c997"]
      }]
    },
    {
      titulo: "Mascotas por estado",
      descripcion: "Cantidad de mascotas según su situación de adopción.",
      tipo: "polarArea",
      etiquetas: ["Disponibles", "En proceso", "Adoptadas", "En recuperación"],
      datasets: [{
        data: [40, 18, 32, 10],
        backgroundColor: [
          "rgba(54, 162, 235, 0.65)",
          "rgba(255, 206, 86, 0.65)",
          "rgba(75, 192, 192, 0.65)",
          "rgba(255, 99, 132, 0.65)"
        ]
      }]
    },
    {
      titulo: "Actividad de adopción",
      descripcion: "Cada burbuja representa un grupo de solicitudes; su tamaño es ilustrativo.",
      tipo: "bubble",
      etiquetas: [],
      datasets: [{
        label: "Grupos de solicitudes",
        data: [
          { x: 5, y: 12, r: 8 },
          { x: 10, y: 18, r: 12 },
          { x: 15, y: 10, r: 6 },
          { x: 20, y: 25, r: 15 }
        ],
        backgroundColor: "rgba(255, 99, 132, 0.6)"
      }]
    },
    {
      titulo: "Adopciones por especie",
      descripcion: "Comparación ilustrativa de adopciones de perros y gatos por año.",
      tipo: "bar",
      etiquetas: ["2023", "2024", "2025", "2026"],
      datasets: [
        {
          label: "Perros",
          data: [30, 45, 55, 65],
          backgroundColor: "rgba(54, 162, 235, 0.7)"
        },
        {
          label: "Gatos",
          data: [20, 32, 40, 48],
          backgroundColor: "rgba(255, 159, 64, 0.7)"
        }
      ],
      apilado: true
    },
    {
      titulo: "Donaciones e ingresos",
      descripcion: "Evolución ilustrativa de donaciones recibidas y metas mensuales.",
      tipo: "line",
      etiquetas: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio"],
      datasets: [
        {
          label: "Donaciones recibidas",
          data: [15, 22, 18, 30, 35, 42],
          borderColor: "rgba(75, 192, 192, 1)",
          backgroundColor: "rgba(75, 192, 192, 0.15)",
          fill: true,
          tension: 0.3
        },
        {
          label: "Meta mensual",
          data: [20, 20, 25, 25, 35, 40],
          borderColor: "rgba(255, 99, 132, 1)",
          backgroundColor: "rgba(255, 99, 132, 0.1)",
          fill: true,
          tension: 0.3
        }
      ]
    }
  ];

  useEffect(() => {
    const instancias = reportes.map((reporte, index) => {
      const canvas = chartsRef.current[index];

      if (!canvas) return null;

      return new Chart(canvas, {
        type: reporte.tipo,
        data: {
          labels: reporte.etiquetas,
          datasets: reporte.datasets
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          resizeDelay: 150,
          animation: {
            duration: 0
          },
          plugins: {
            legend: {
              position: "bottom"
            }
          },
          scales: ["bar", "line", "scatter", "bubble"].includes(reporte.tipo)
            ? {
                x: reporte.apilado ? { stacked: true } : {},
                y: {
                  beginAtZero: true,
                  stacked: !!reporte.apilado
                }
              }
            : {}
        }
      });
    });

    return () => {
      instancias.forEach((chart) => chart?.destroy());
      chartsRef.current = [];
    };
  }, []);

  return (
    <main
      className="container-fluid px-md-4 py-4"
      style={{
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        overflowX: "hidden"
      }}
    >
      <h4 className="mb-2">Reportes</h4>

      <p className="text-muted mb-4">
        Explora los reportes de Kiwi Ayuda para conocer la actividad
        de adopciones, mascotas, usuarios y donaciones.
      </p>

      <div className="row">
        {reportes.map((reporte, index) => (
          <div
            className="col-12 col-md-6 mb-4"
            key={reporte.titulo}
            style={{ minWidth: 0 }}
          >
            <div
              className="card h-100 shadow-sm"
              style={{
                minWidth: 0,
                maxWidth: "100%",
                overflow: "hidden"
              }}
            >
              <div className="card-body" style={{ minWidth: 0 }}>
                <h5 className="card-title mb-3">
                  {reporte.titulo}
                </h5>

                <p className="small text-muted">
                  {reporte.descripcion}
                </p>

                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "220px",
                    minWidth: 0,
                    overflow: "hidden"
                  }}
                >
                  <canvas
                    ref={(elemento) => {
                      chartsRef.current[index] = elemento;
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      maxWidth: "100%"
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
