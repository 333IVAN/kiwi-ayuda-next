"use client";
export function validarRunChileno(run) {
  const runLimpio = run.replace(/[.-]/g, "").toUpperCase();

  if (!/^\d{7,8}[0-9K]$/.test(runLimpio)) {
    return false;
  }

  const cuerpo = runLimpio.slice(0, -1);
  const digitoIngresado = runLimpio.slice(-1);

  let suma = 0;
  let multiplicador = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const resto = 11 - (suma % 11);

  let digitoCalculado;

  if (resto === 11) {
    digitoCalculado = "0";
  } else if (resto === 10) {
    digitoCalculado = "K";
  } else {
    digitoCalculado = String(resto);
  }

  return digitoIngresado === digitoCalculado;
}

function DatosPersonales({ datos, onChange }) {
  return (
    <>
      <div className="mb-3">
        <label htmlFor="run" className="form-label">
          RUN *
        </label>
        <input
          id="run"
          type="text"
          name="run"
          className="form-control"
          placeholder="12.345.678-9"
          value={datos.run}
          onChange={onChange}
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="fechaNacimiento" className="form-label">
          Fecha de nacimiento *
        </label>
        <input
          id="fechaNacimiento"
          type="date"
          name="fechaNacimiento"
          className="form-control"
          max={new Date().toLocaleDateString("en-CA")}
          value={datos.fechaNacimiento}
          onChange={onChange}
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="nombre" className="form-label">
          Nombre *
        </label>
        <input
          id="nombre"
          type="text"
          name="nombre"
          className="form-control"
          value={datos.nombre}
          onChange={onChange}
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="segundoNombre" className="form-label">
          Segundo nombre
        </label>
        <input
          id="segundoNombre"
          type="text"
          name="segundoNombre"
          className="form-control"
          value={datos.segundoNombre}
          onChange={onChange}
        />
      </div>

      <div className="mb-3">
        <label htmlFor="apellidoPaterno" className="form-label">
          Apellido paterno *
        </label>
        <input
          id="apellidoPaterno"
          type="text"
          name="apellidoPaterno"
          className="form-control"
          value={datos.apellidoPaterno}
          onChange={onChange}
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="apellidoMaterno" className="form-label">
          Apellido materno
        </label>
        <input
          id="apellidoMaterno"
          type="text"
          name="apellidoMaterno"
          className="form-control"
          value={datos.apellidoMaterno}
          onChange={onChange}
        />
      </div>

      <div className="mb-3">
        <label htmlFor="correoSolicitante" className="form-label">
          Correo electrónico *
        </label>
        <input
          id="correoSolicitante"
          type="email"
          name="correoSolicitante"
          className="form-control"
          value={datos.correoSolicitante}
          onChange={onChange}
          required
        />
      </div>
    </>
  );
}

export default DatosPersonales;
