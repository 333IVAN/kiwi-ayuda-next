function TarjetaMascota({ mascota, onAdoptar }) {
  return (
    <div className="card h-100 shadow-sm">
      <img
        src={mascota.imagen}
        className="card-img-top imagen-mascota"
        alt={mascota.nombre}
      />

      <div className="card-body d-flex flex-column">
        <h3 className="card-title">{mascota.nombre}</h3>

        <p className="text-muted mb-2">
          {mascota.especie} · {mascota.edad} · {mascota.sexo}
        </p>

        <p className="card-text">{mascota.descripcion}</p>

        <button
          className="btn btn-primary mt-auto"
          onClick={() => onAdoptar(mascota)}
        >
          Adoptar
        </button>
      </div>
    </div>
  );
}

export default TarjetaMascota;
