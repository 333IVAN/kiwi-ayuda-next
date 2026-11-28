"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext.jsx";

export default function AdminLayout({ children }) {
  const { cerrarSesion } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const manejarCierreSesion = () => {
    cerrarSesion();
    router.push("/");
  };

  const volverAlListadoMascotas = () => {
    window.dispatchEvent(new Event("admin-mascotas-listado"));
  };

  const enlaces = [
    {
      href: "/admin",
      texto: "Dashboard",
      icono: "bi-speedometer2",
      exacto: true,
    },
    {
      href: "/admin/mascotas",
      texto: "Mascotas",
      icono: "bi-heart",
      exacto: false,
    },
    {
      href: "/admin/solicitudes",
      texto: "Solicitudes",
      icono: "bi-clipboard-check",
      exacto: false,
    },
    {
      href: "/admin/usuarios",
      texto: "Usuarios",
      icono: "bi-people",
      exacto: false,
    },
    {
      href: "/admin/reportes",
      texto: "Reportes",
      icono: "bi-bar-chart",
      exacto: false,
    },
  ];

  return (
    <div className="admin-layout d-flex min-vh-100 bg-light">
      <aside
        className="admin-sidebar bg-dark text-white d-flex flex-column p-3"
      >
        <Link
          href="/admin"
          className="text-white text-decoration-none fs-4 fw-bold mb-4"
        >
          Kiwi Ayuda
        </Link>

        <div className="text-uppercase text-secondary small mb-2">
          Panel administrativo
        </div>

        <nav className="nav nav-pills flex-column gap-2">
          {enlaces.map((enlace) => {
            const activo = enlace.exacto
              ? pathname === enlace.href
              : pathname === enlace.href ||
                pathname.startsWith(`${enlace.href}/`);

            return (
              <Link
                key={enlace.href}
                href={enlace.href}
                onClick={
                  enlace.href === "/admin/mascotas"
                    ? volverAlListadoMascotas
                    : undefined
                }
                className={`nav-link ${
                  activo ? "active" : "text-white"
                }`}
              >
                <i className={`bi ${enlace.icono} me-2`}></i>
                {enlace.texto}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-4">
          <Link href="/" className="btn btn-outline-light w-100">
            <i className="bi bi-house me-2"></i>
            Página principal
          </Link>

          <button
            type="button"
            className="btn btn-outline-secondary w-100 mt-2"
            onClick={manejarCierreSesion}
          >
            <i className="bi bi-box-arrow-left me-2"></i>
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="admin-main flex-grow-1 p-3 p-md-4">
        {children}
      </main>
    </div>
  );
}
