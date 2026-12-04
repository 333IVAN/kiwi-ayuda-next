"use client";

import { useEffect, useState } from "react";
import { obtenerMascotasBackend } from "../data/mascotas.js";
import TarjetaMascotas from "../components/TarjetaMascotas.jsx";
import Contacto from "../components/Contacto.jsx";
import Footer from "../components/Footer.jsx";

const laminas = [
  {
    titulo: "Un hogar cambia una vida",
    texto:
      "Cada mascota merece una familia que la cuide, la respete y la llene de cariño.",
    imagen: "/img/pugger.jpg",
    alt: "Mascota esperando una familia",
    boton: "Conocer mascotas",
    href: "/mascotas",
  },
  {
    titulo: "Pequeñas ayudas, grandes cambios",
    texto:
      "Tus donaciones nos ayudan a entregar alimento, cuidados y nuevas oportunidades.",
    imagen: "/img/eat.jpg",
    alt: "Ayuda y cuidado de animales rescatados",
    boton: "Hacer una donación",
    href: "/donaciones",
  },
  {
    titulo: "Sé parte de Kiwi Ayuda",
    texto:
      "Comparte tu tiempo, participa y ayúdanos a construir un futuro mejor para los animales.",
    imagen: "/img/smile.jpg",
    alt: "Personas ayudando a los animales",
    boton: "Saber más",
    href: "#contacto",
  },
];

const acciones = [
  {
    titulo: "Donaciones",
    texto:
      "Tus aportes pueden ayudarnos a cubrir alimentos, tratamientos y cuidados para nuestros animales.",
    imagen: "/img/donac.jpg",
    alt: "Donaciones para animales",
    boton: "Donar",
    href: "/donaciones",
  },
  {
    titulo: "Adopción",
    texto: "Conoce a las mascotas que buscan una familia.",
    imagen: "/img/adoptar.jpg",
    alt: "Mascota en busca de un hogar",
    boton: "Ver mascotas",
    href: "/mascotas",
  },
  {
    titulo: "Voluntariado",
    texto:
      "Comparte tus habilidades y tu tiempo para ayudar a los animales que más lo necesitan.",
    imagen: "/img/volun.jpg",
    alt: "Voluntariado animal",
    boton: "Saber más",
    href: "#contacto",
  },
];

type Mascota = {
  id: number;
  nombre: string;
  especie: string;
  raza?: string;
  peso: number;
  edad: number;
  coordinadorId: number;
  coordinador?: unknown;
};

function obtenerMascotasAleatorias(mascotas: Mascota[]): Mascota[] {
  return [...mascotas]
    .sort(() => Math.random() - 0.5)
    .slice(0, 4);
}

export default function Inicio() {
  const [laminaActual, setLaminaActual] = useState(0);
  const [mascotasDestacadas, setMascotasDestacadas] = useState<Mascota[]>([]);
  const [cargandoMascotas, setCargandoMascotas] = useState(true);
  const [errorMascotas, setErrorMascotas] = useState("");

  useEffect(() => {
    async function cargarMascotas() {
      try {
        const mascotas = await obtenerMascotasBackend();

        setMascotasDestacadas(
          obtenerMascotasAleatorias(mascotas)
        );
      } catch (error) {
        console.error("Error al cargar mascotas:", error);
        setErrorMascotas("No fue posible cargar las mascotas.");
      } finally {
        setCargandoMascotas(false);
      }
    }

    cargarMascotas();
  }, []);

  function cambiarLamina(direccion: number) {
    setLaminaActual(
      (actual) => (actual + direccion + laminas.length) % laminas.length
    );
  }

  return (
    <>
      <section
        className="inicio-carrusel"
        aria-label="Presentación de Kiwi Ayuda"
      >
        {laminas.map((item, indice) => (
          <div
            key={item.titulo}
            className={`inicio-lamina ${
              indice === laminaActual ? "activa" : ""
            }`}
            aria-hidden={indice !== laminaActual}
          >
            <img src={item.imagen} alt={item.alt} />

            <div className="inicio-carrusel-capa">
              <div className="container">
                <span className="inicio-etiqueta">
                  Fundación Kiwi Ayuda
                </span>
                <h1>{item.titulo}</h1>
                <p>{item.texto}</p>

                <a
                  href={item.href}
                  className="btn btn-primary btn-lg mt-3"
                  tabIndex={indice === laminaActual ? 0 : -1}
                >
                  {item.boton}
                </a>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          className="inicio-control anterior"
          onClick={() => cambiarLamina(-1)}
          aria-label="Lámina anterior"
        >
          ‹
        </button>

        <button
          type="button"
          className="inicio-control siguiente"
          onClick={() => cambiarLamina(1)}
          aria-label="Lámina siguiente"
        >
          ›
        </button>

        <div className="inicio-indicadores">
          {laminas.map((item, indice) => (
            <button
              key={item.titulo}
              type="button"
              className={indice === laminaActual ? "activo" : ""}
              onClick={() => setLaminaActual(indice)}
              aria-label={`Mostrar lámina ${indice + 1}`}
              aria-current={indice === laminaActual ? "true" : undefined}
            />
          ))}
        </div>
      </section>

      <main>
        <section className="container inicio-seccion">
          <div className="inicio-encabezado">
            <h2 className="titulo-seccion">¿Cómo puedes ayudar?</h2>
            <p>
              Hay muchas maneras de cambiar la vida de un animal.
              Encuentra la forma de colaborar que más te identifique.
            </p>
          </div>

          <div className="row g-4">
            {acciones.map((accion) => (
              <div className="col-12 col-md-6 col-lg-4" key={accion.titulo}>
                <article className="card inicio-accion h-100">
                  <img
                    src={accion.imagen}
                    className="card-img-top"
                    alt={accion.alt}
                  />

                  <div className="card-body d-flex flex-column">
                    <h3 className="card-title">{accion.titulo}</h3>
                    <p className="card-text">{accion.texto}</p>

                    <div className="mt-auto pt-3">
                      <a href={accion.href} className="btn btn-primary">
                        {accion.boton}
                      </a>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </section>

        <section className="inicio-mascotas" id="mascotas-destacadas">
          <div className="container inicio-seccion">
            <div className="inicio-encabezado">
              <h2 className="titulo-seccion">Nuestras mascotas</h2>
              <p>
                Conoce algunas de las mascotas registradas en Kiwi Ayuda.
              </p>
            </div>

            {cargandoMascotas ? (
              <p className="text-center">Cargando mascotas...</p>
            ) : errorMascotas ? (
              <p className="text-center text-danger">{errorMascotas}</p>
            ) : mascotasDestacadas.length > 0 ? (
              <div className="row g-4">
                {mascotasDestacadas.map((mascota) => (
                  <div
                    className="col-12 col-sm-6 col-lg-3"
                    key={mascota.id}
                  >
                    <TarjetaMascotas
                      mascota={mascota}
                      onAdoptar={() => {
                        window.location.href = "/mascotas";
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center">
                Actualmente no hay mascotas registradas.
              </p>
            )}

            <div className="text-center mt-4">
              <a href="/mascotas" className="btn btn-primary btn-lg">
                Ver todas las mascotas
              </a>
            </div>
          </div>
        </section>

        <Contacto />
      </main>

      <Footer />
    </>
  );
}
