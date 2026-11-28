describe("Gestión de mascotas", () => {
  let obtenerMascotas;
  let agregarMascota;
  let actualizarMascota;
  let eliminarMascota;
  let almacenamiento;

  beforeAll(async () => {
    ({
      obtenerMascotas,
      agregarMascota,
      actualizarMascota,
      eliminarMascota,
    } = await import("../../data/mascotas.js"));
  });

  beforeEach(() => {
    almacenamiento = {};

    global.window = {};

    global.localStorage = {
      getItem(clave) {
        return almacenamiento[clave] ?? null;
      },
      setItem(clave, valor) {
        almacenamiento[clave] = String(valor);
      },
      removeItem(clave) {
        delete almacenamiento[clave];
      },
      clear() {
        almacenamiento = {};
      },
    };
  });

  it("debería devolver las tres mascotas iniciales", () => {
    const mascotas = obtenerMascotas();

    expect(mascotas.length).toBe(3);
    expect(mascotas[0].nombre).toBe("Luna");
    expect(mascotas[1].nombre).toBe("Michi");
    expect(mascotas[2].nombre).toBe("Max");
  });

  it("debería agregar una mascota nueva", () => {
    spyOn(Date, "now").and.returnValue(1000);

    const nueva = agregarMascota({
      nombre: "Rocky",
      especie: "Perro",
      edad: "4 años",
      sexo: "Macho",
      descripcion: "Juguetón.",
      imagen: "/img/rocky.jpg",
      disponible: true,
    });

    expect(nueva.id).toBe(1000);
    expect(nueva.nombre).toBe("Rocky");
    expect(obtenerMascotas().length).toBe(4);
  });

  it("debería actualizar una mascota existente", () => {
    const actualizada = actualizarMascota(1, {
      nombre: "Luna actualizada",
    });

    expect(actualizada.nombre).toBe("Luna actualizada");
    expect(actualizada.id).toBe(1);
    expect(obtenerMascotas()[0].nombre).toBe("Luna actualizada");
  });

  it("debería devolver null si la mascota no existe al actualizar", () => {
    const resultado = actualizarMascota(999, {
      nombre: "Inexistente",
    });

    expect(resultado).toBeNull();
  });

  it("debería eliminar una mascota existente", () => {
    const resultado = eliminarMascota(1);

    expect(resultado).toBeTrue();
    expect(obtenerMascotas().length).toBe(2);
    expect(obtenerMascotas().some((mascota) => mascota.id === 1)).toBeFalse();
  });

  it("debería devolver false si la mascota no existe al eliminar", () => {
    const resultado = eliminarMascota(999);

    expect(resultado).toBeFalse();
    expect(obtenerMascotas().length).toBe(3);
  });
});
