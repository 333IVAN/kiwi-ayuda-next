"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LoginModal from "./LoginModal.jsx";
import { useAuth, ROL_ADMIN } from "../context/AuthContext.jsx";

function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const pathname = usePathname();

  const manejarCierreSesion = () => {
    cerrarSesion();
    setMostrarLogin(false);
    setMenuAbierto(false);
  };

  const obtenerClase = (ruta) =>
    `nav-link${pathname === ruta ? " active" : ""}`;

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <>
      <nav className="navbar navbar-expand-lg sticky-top">
        <div className="container">
          <Link
            className="navbar-brand d-flex align-items-center gap-2"
            href="/"
            onClick={cerrarMenu}
          >
            <img
              src="/img/logo.png"
              alt="Logo Kiwi Ayuda"
              className="navbar-logo"
            />
            Kiwi Ayuda
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-controls="menuNavegacion"
            aria-expanded={menuAbierto}
            aria-label="Abrir o cerrar menú"
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div
            id="menuNavegacion"
            className={`collapse navbar-collapse${menuAbierto ? " show" : ""}`}
          >
            <div className="navbar-nav ms-auto align-items-lg-center">
              <Link className={obtenerClase("/")} href="/" onClick={cerrarMenu}>
                Inicio
              </Link>

              <Link
                className={obtenerClase("/contacto")}
                href="/contacto"
                onClick={cerrarMenu}
              >
                Contacto
              </Link>

              <Link
                className={obtenerClase("/nosotros")}
                href="/nosotros"
                onClick={cerrarMenu}
              >
                Nosotros
              </Link>

              <Link
                className={obtenerClase("/blogs")}
                href="/blogs"
                onClick={cerrarMenu}
              >
                Blogs
              </Link>

              <Link
                className={obtenerClase("/mascotas")}
                href="/mascotas"
                onClick={cerrarMenu}
              >
                Mascotas
              </Link>

              <Link
                className={obtenerClase("/solicitudes")}
                href="/solicitudes"
                onClick={cerrarMenu}
              >
                Solicitudes
              </Link>

              {usuario?.roles?.includes(ROL_ADMIN) && (
                <Link
                  className={obtenerClase("/admin")}
                  href="/admin"
                  onClick={cerrarMenu}
                >
                  Administración
                </Link>
              )}

              {usuario ? (
                <button
                  type="button"
                  className="btn btn-outline-danger ms-lg-3 my-2 my-lg-0"
                  onClick={manejarCierreSesion}
                >
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Cerrar sesión
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-success ms-lg-3 my-2 my-lg-0"
                  onClick={() => {
                    cerrarMenu();
                    setMostrarLogin(true);
                  }}
                >
                  Iniciar sesión
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <LoginModal
        mostrar={mostrarLogin}
        onCerrar={() => setMostrarLogin(false)}
      />
    </>
  );
}

export default Navbar;
