function TarjetaMascota({ mascota, onAdoptar }) {
  return (
    <div className="card h-100 shadow-sm">
      <div className="card-body d-flex flex-column">
        <h3 className="card-title">{mascota.nombre}</h3>

        <p className="text-muted mb-2">
          {mascota.especie}
          {mascota.raza ? ` · ${mascota.raza}` : ""}
        </p>

        <p className="card-text">
          Edad: {mascota.edad} años
        </p>

        <p className="card-text">
          Peso: {mascota.peso} kg
        </p>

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
