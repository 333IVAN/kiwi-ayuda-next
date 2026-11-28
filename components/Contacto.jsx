"use client";
import { useState } from 'react'

function Contacto() {
  const [datos, setDatos] = useState({
    nombre: '',
    correo: '',
    asunto: '',
    mensaje: '',
  })

  function manejarCambio(e) {
    const { name, value } = e.target

    setDatos((actuales) => ({
      ...actuales,
      [name]: value,
    }))
  }

  function manejarEnvio(e) {
    e.preventDefault()

    const destinatario = 'contacto@kiwiayuda.cl'
    const asunto = encodeURIComponent(datos.asunto)
    const cuerpo = encodeURIComponent(
      `Nombre: ${datos.nombre}\nCorreo: ${datos.correo}\n\nMensaje:\n${datos.mensaje}`
    )

    window.location.href = `mailto:${destinatario}?subject=${asunto}&body=${cuerpo}`
  }

  return (
    <section id="contacto" className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="titulo-seccion">Contáctanos</h2>
          <p className="text-muted">
            ¿Tienes dudas sobre adopciones o quieres colaborar con Kiwi Ayuda?
            Escríbenos.
          </p>
        </div>

        <div className="row justify-content-center">
          <div className="col-12 col-md-9 col-lg-7">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4 p-md-5">
                <form onSubmit={manejarEnvio}>
                  <div className="mb-3">
                    <label htmlFor="contactoNombre" className="form-label">
                      Nombre completo
                    </label>
                    <input
                      id="contactoNombre"
                      name="nombre"
                      type="text"
                      className="form-control"
                      value={datos.nombre}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="contactoCorreo" className="form-label">
                      Correo electrónico
                    </label>
                    <input
                      id="contactoCorreo"
                      name="correo"
                      type="email"
                      className="form-control"
                      placeholder="correo@ejemplo.cl"
                      value={datos.correo}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="contactoAsunto" className="form-label">
                      Asunto
                    </label>
                    <input
                      id="contactoAsunto"
                      name="asunto"
                      type="text"
                      className="form-control"
                      value={datos.asunto}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label htmlFor="contactoMensaje" className="form-label">
                      Mensaje
                    </label>
                    <textarea
                      id="contactoMensaje"
                      name="mensaje"
                      className="form-control"
                      rows="5"
                      value={datos.mensaje}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-success w-100">
                    <i className="bi bi-envelope me-2"></i>
                    Preparar correo
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contacto
