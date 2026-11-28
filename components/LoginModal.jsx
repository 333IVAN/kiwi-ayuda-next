"use client";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { validarLogin, registrarUsuario } from "../data/usuarios.js";

function LoginModal({ mostrar, onCerrar }) {
  const { iniciarSesion } = useAuth()

  const [modo, setModo] = useState('login')
  const [pnombre, setPnombre] = useState('')
  const [snombre, setSnombre] = useState('')
  const [appaterno, setAppaterno] = useState('')
  const [apmaterno, setApmaterno] = useState('')
  const [rutCompleto, setRutCompleto] = useState('')
  const [telefono, setTelefono] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [confirmarContrasena, setConfirmarContrasena] = useState('')
  const [mensaje, setMensaje] = useState('')

  const limpiarFormulario = () => {
    setPnombre('')
    setSnombre('')
    setAppaterno('')
    setApmaterno('')
    setRutCompleto('')
    setTelefono('')
    setCorreo('')
    setContrasena('')
    setConfirmarContrasena('')
    setMensaje('')
  }

  const cambiarModo = (nuevoModo) => {
    limpiarFormulario()
    setModo(nuevoModo)
  }

  const manejarCierre = () => {
    limpiarFormulario()
    setModo('login')
    onCerrar()
  }

  const manejarSubmit = (e) => {
    e.preventDefault()
    setMensaje('')

    try {
      if (modo === 'registro') {
        if (contrasena !== confirmarContrasena) {
          setMensaje('Las contraseñas no coinciden.')
          return
        }

        if (contrasena.length < 6) {
          setMensaje('La contraseña debe tener al menos 6 caracteres.')
          return
        }

        const nuevoUsuario = registrarUsuario({
          pnombre,
          snombre,
          appaterno,
          apmaterno,
          rutCompleto,
          telefono,
          correo,
          contrasena,
        })

        const { contrasena: _, ...datosSesion } = nuevoUsuario
        iniciarSesion(datosSesion)
        manejarCierre()
        return
      }

      const usuario = validarLogin(correo, contrasena)
      const { contrasena: _, ...datosSesion } = usuario

      iniciarSesion(datosSesion)
      manejarCierre()
    } catch (error) {
      setMensaje(error.message || 'Ocurrió un error. Inténtalo nuevamente.')
    }
  }

  if (!mostrar) return null

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="loginModalTitulo"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        overflowY: 'auto',
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) manejarCierre()
      }}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
        style={{ maxHeight: '95vh' }}
      >
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="loginModalTitulo">
              {modo === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
            </h5>

            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={manejarCierre}
            />
          </div>

          <form onSubmit={manejarSubmit}>
            <div
              className="modal-body"
              style={{ overflowY: 'auto', maxHeight: '65vh' }}
            >
              <p className="text-secondary">
                {modo === 'login'
                  ? 'Bienvenido de vuelta a Kiwi Ayuda.'
                  : 'Completa tus datos para crear tu cuenta.'}
              </p>

              {mensaje && (
                <div className="alert alert-danger" role="alert">
                  {mensaje}
                </div>
              )}

              {modo === 'registro' && (
                <>
                  <div className="mb-3">
                    <label htmlFor="registroPnombre" className="form-label">
                      Primer nombre
                    </label>
                    <input
                      id="registroPnombre"
                      type="text"
                      className="form-control"
                      value={pnombre}
                      onChange={(e) => setPnombre(e.target.value)}
                      autoComplete="given-name"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="registroSnombre" className="form-label">
                      Segundo nombre (opcional)
                    </label>
                    <input
                      id="registroSnombre"
                      type="text"
                      className="form-control"
                      value={snombre}
                      onChange={(e) => setSnombre(e.target.value)}
                      autoComplete="additional-name"
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="registroAppaterno" className="form-label">
                      Apellido paterno
                    </label>
                    <input
                      id="registroAppaterno"
                      type="text"
                      className="form-control"
                      value={appaterno}
                      onChange={(e) => setAppaterno(e.target.value)}
                      autoComplete="family-name"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="registroApmaterno" className="form-label">
                      Apellido materno
                    </label>
                    <input
                      id="registroApmaterno"
                      type="text"
                      className="form-control"
                      value={apmaterno}
                      onChange={(e) => setApmaterno(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="registroRut" className="form-label">
                      RUT
                    </label>
                    <input
                      id="registroRut"
                      type="text"
                      className="form-control"
                      placeholder="12.345.678-5"
                      value={rutCompleto}
                      onChange={(e) => setRutCompleto(e.target.value)}
                      autoComplete="off"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="registroTelefono" className="form-label">
                      Teléfono
                    </label>
                    <input
                      id="registroTelefono"
                      type="tel"
                      className="form-control"
                      placeholder="912345678"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      autoComplete="tel"
                      required
                    />
                  </div>
                </>
              )}

              <div className="mb-3">
                <label htmlFor="loginCorreo" className="form-label">
                  Correo electrónico
                </label>
                <input
                  id="loginCorreo"
                  type="email"
                  className="form-control"
                  placeholder="correo@ejemplo.cl"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="loginContrasena" className="form-label">
                  Contraseña
                </label>
                <input
                  id="loginContrasena"
                  type="password"
                  className="form-control"
                  placeholder="Mínimo 6 caracteres"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  autoComplete={
                    modo === 'login' ? 'current-password' : 'new-password'
                  }
                  required
                />
              </div>

              {modo === 'registro' && (
                <div className="mb-3">
                  <label htmlFor="confirmarContrasena" className="form-label">
                    Confirmar contraseña
                  </label>
                  <input
                    id="confirmarContrasena"
                    type="password"
                    className="form-control"
                    value={confirmarContrasena}
                    onChange={(e) => setConfirmarContrasena(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>
              )}

              <div className="text-center mt-3">
                {modo === 'login' ? (
                  <p className="mb-0">
                    ¿No tienes cuenta?{' '}
                    <button
                      type="button"
                      className="btn btn-link p-0"
                      onClick={() => cambiarModo('registro')}
                    >
                      Regístrate aquí
                    </button>
                  </p>
                ) : (
                  <p className="mb-0">
                    ¿Ya tienes cuenta?{' '}
                    <button
                      type="button"
                      className="btn btn-link p-0"
                      onClick={() => cambiarModo('login')}
                    >
                      Volver a iniciar sesión
                    </button>
                  </p>
                )}
              </div>
            </div>

            <div className="modal-footer d-flex justify-content-between">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={manejarCierre}
              >
                Cerrar
              </button>

              <button type="submit" className="btn btn-success">
                {modo === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginModal
