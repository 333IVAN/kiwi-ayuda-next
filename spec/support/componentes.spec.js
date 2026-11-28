
import { createRequire } from "node:module";
import React, { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { JSDOM } from "jsdom";

const require = createRequire(import.meta.url);

require("@babel/register").default({
  extensions: [".js", ".jsx"],
  ignore: [/node_modules/],
  configFile: "./babel.config.json",
});

const TarjetaMascota =
  require("../../components/TarjetaMascotas.jsx").default;

const validarRunChileno =
  require("../../components/DatosPersonales.jsx").validarRunChileno;

function Lista({ elementos }) {
  return React.createElement(
    "ul",
    null,
    elementos.map((elemento) =>
      React.createElement("li", { key: elemento }, elemento)
    )
  );
}

function MensajeError({ error }) {
  return error
    ? React.createElement("p", null, "Ha ocurrido un error")
    : null;
}

function Boton({ etiqueta, onClick }) {
  return React.createElement("button", { onClick }, etiqueta);
}

function Formulario() {
  const [nombre, setNombre] = useState("");

  return React.createElement("input", {
    value: nombre,
    onChange: (evento) => setNombre(evento.target.value),
  });
}

describe("Pruebas de componentes React", () => {
  let contenedor;
  let raiz;
  let dom;

  beforeEach(() => {
    dom = new JSDOM("<!doctype html><html><body></body></html>");
    global.window = dom.window;
    global.document = dom.window.document;
    global.IS_REACT_ACT_ENVIRONMENT = true;

    contenedor = document.createElement("div");
    document.body.appendChild(contenedor);
    raiz = createRoot(contenedor);
  });

  afterEach(() => {
    if (raiz) {
      act(() => raiz.unmount());
    }

    if (dom) {
      dom.window.close();
    }
  });

  it("renderiza todos los elementos de una lista", () => {
    act(() => {
      raiz.render(
        React.createElement(Lista, {
          elementos: ["Luna", "Michi", "Max"],
        })
      );
    });

    expect(contenedor.querySelectorAll("li").length).toBe(3);
    expect(contenedor.textContent).toContain("Luna");
    expect(contenedor.textContent).toContain("Michi");
    expect(contenedor.textContent).toContain("Max");
  });

  it("muestra el mensaje solo cuando existe un error", () => {
    act(() => {
      raiz.render(React.createElement(MensajeError, { error: false }));
    });

    expect(contenedor.textContent).toBe("");

    act(() => {
      raiz.render(React.createElement(MensajeError, { error: true }));
    });

    expect(contenedor.textContent).toBe("Ha ocurrido un error");
  });

  it("recibe la etiqueta y la función onClick del botón", () => {
    const accion = jasmine.createSpy("onClick");

    act(() => {
      raiz.render(
        React.createElement(Boton, {
          etiqueta: "Guardar",
          onClick: accion,
        })
      );
    });

    const boton = contenedor.querySelector("button");

    expect(boton.textContent).toBe("Guardar");

    act(() => {
      boton.dispatchEvent(
        new dom.window.MouseEvent("click", { bubbles: true })
      );
    });

    expect(accion).toHaveBeenCalled();
  });

  it("actualiza el estado cuando el usuario escribe", () => {
    act(() => {
      raiz.render(React.createElement(Formulario));
    });

    const input = contenedor.querySelector("input");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        dom.window.HTMLInputElement.prototype,
        "value"
      ).set;

      setter.call(input, "Camila");
      input.dispatchEvent(
        new dom.window.Event("input", { bubbles: true })
      );
    });

    expect(input.value).toBe("Camila");
  });
});

describe("Componente TarjetaMascota", () => {
  let contenedor;
  let raiz;
  let dom;

  const mascota = {
    id: 1,
    nombre: "Luna",
    especie: "Perro",
    edad: "3 años",
    sexo: "Hembra",
    descripcion: "Cariñosa y juguetona",
    imagen: "/img/luna.jpg",
  };

  beforeEach(() => {
    dom = new JSDOM("<!doctype html><html><body></body></html>");
    global.window = dom.window;
    global.document = dom.window.document;
    global.IS_REACT_ACT_ENVIRONMENT = true;

    contenedor = document.createElement("div");
    document.body.appendChild(contenedor);
    raiz = createRoot(contenedor);
  });

  afterEach(() => {
    if (raiz) {
      act(() => raiz.unmount());
    }

    if (dom) {
      dom.window.close();
    }
  });

  it("muestra los datos de la mascota", () => {
    act(() => {
      raiz.render(
        React.createElement(TarjetaMascota, {
          mascota,
          onAdoptar: () => {},
        })
      );
    });

    expect(contenedor.textContent).toContain("Luna");
    expect(contenedor.textContent).toContain("Perro");
    expect(contenedor.textContent).toContain("3 años");
    expect(contenedor.textContent).toContain("Hembra");
    expect(contenedor.textContent).toContain("Cariñosa y juguetona");
  });

  it("muestra la descripción completa de la mascota", () => {
    act(() => {
      raiz.render(
        React.createElement(TarjetaMascota, {
          mascota,
          onAdoptar: () => {},
        })
      );
    });

    expect(
      contenedor.querySelector(".card-text").textContent
    ).toBe("Cariñosa y juguetona");
  });

  it("muestra la imagen con el nombre como texto alternativo", () => {
    act(() => {
      raiz.render(
        React.createElement(TarjetaMascota, {
          mascota,
          onAdoptar: () => {},
        })
      );
    });

    const imagen = contenedor.querySelector("img");

    expect(imagen).not.toBeNull();
    expect(imagen.getAttribute("src")).toBe("/img/luna.jpg");
    expect(imagen.getAttribute("alt")).toBe("Luna");
  });

  it("aplica las clases CSS esperadas a la tarjeta", () => {
    act(() => {
      raiz.render(
        React.createElement(TarjetaMascota, {
          mascota,
          onAdoptar: () => {},
        })
      );
    });

    expect(contenedor.querySelector(".card")).not.toBeNull();
    expect(contenedor.querySelector(".card-body")).not.toBeNull();
    expect(contenedor.querySelector(".card-title")).not.toBeNull();
    expect(contenedor.querySelector(".btn-primary")).not.toBeNull();
  });

  it("muestra el botón Adoptar", () => {
    act(() => {
      raiz.render(
        React.createElement(TarjetaMascota, {
          mascota,
          onAdoptar: () => {},
        })
      );
    });

    const boton = contenedor.querySelector("button");

    expect(boton).not.toBeNull();
    expect(boton.textContent).toBe("Adoptar");
  });

  it("llama a onAdoptar con la mascota seleccionada", () => {
    const onAdoptar = jasmine.createSpy("onAdoptar");

    act(() => {
      raiz.render(
        React.createElement(TarjetaMascota, {
          mascota,
          onAdoptar,
        })
      );
    });

    const boton = contenedor.querySelector("button");

    act(() => {
      boton.dispatchEvent(
        new dom.window.MouseEvent("click", { bubbles: true })
      );
    });

    expect(onAdoptar).toHaveBeenCalledOnceWith(mascota);
  });

  it("llama a onAdoptar una vez por cada clic", () => {
    const onAdoptar = jasmine.createSpy("onAdoptar");

    act(() => {
      raiz.render(
        React.createElement(TarjetaMascota, {
          mascota,
          onAdoptar,
        })
      );
    });

    const boton = contenedor.querySelector("button");

    act(() => {
      boton.dispatchEvent(
        new dom.window.MouseEvent("click", { bubbles: true })
      );
      boton.dispatchEvent(
        new dom.window.MouseEvent("click", { bubbles: true })
      );
      boton.dispatchEvent(
        new dom.window.MouseEvent("click", { bubbles: true })
      );
    });

    expect(onAdoptar).toHaveBeenCalledTimes(3);
    expect(onAdoptar).toHaveBeenCalledWith(mascota);
  });

  it("permite volver a renderizar otra mascota", () => {
    const otraMascota = {
      id: 2,
      nombre: "Michi",
      especie: "Gato",
      edad: "1 año",
      sexo: "Macho",
      descripcion: "Tranquilo y curioso",
      imagen: "/img/michi.jpg",
    };

    act(() => {
      raiz.render(
        React.createElement(TarjetaMascota, {
          mascota,
          onAdoptar: () => {},
        })
      );
    });

    expect(contenedor.textContent).toContain("Luna");

    act(() => {
      raiz.render(
        React.createElement(TarjetaMascota, {
          mascota: otraMascota,
          onAdoptar: () => {},
        })
      );
    });

    expect(contenedor.textContent).toContain("Michi");
    expect(contenedor.textContent).toContain("Gato");
    expect(contenedor.textContent).toContain("Tranquilo y curioso");
    expect(contenedor.textContent).not.toContain("Luna");
    expect(
      contenedor.querySelector("img").getAttribute("src")
    ).toBe("/img/michi.jpg");
  });

  it("mantiene el nombre de la mascota en el título", () => {
    act(() => {
      raiz.render(
        React.createElement(TarjetaMascota, {
          mascota,
          onAdoptar: () => {},
        })
      );
    });

    expect(
      contenedor.querySelector("h3.card-title").textContent
    ).toBe("Luna");
  });
});

describe("Validación del RUN chileno", () => {
  it("acepta un RUN válido con puntos y guion", () => {
    expect(validarRunChileno("11.111.111-1")).toBeTrue();
  });

  it("acepta un RUN válido sin puntos ni guion", () => {
    expect(validarRunChileno("111111111")).toBeTrue();
  });

  it("acepta un RUN válido cuyo dígito verificador es K", () => {
    expect(validarRunChileno("40.000.000-K")).toBeTrue();
  });

  it("rechaza un RUN con dígito verificador incorrecto", () => {
    expect(validarRunChileno("12.345.678-9")).toBeFalse();
  });

  it("rechaza un RUN demasiado corto", () => {
    expect(validarRunChileno("123-4")).toBeFalse();
  });

  it("rechaza un RUN con letras en el cuerpo", () => {
    expect(validarRunChileno("12.345.67A-5")).toBeFalse();
  });

  it("rechaza un RUN vacío", () => {
    expect(validarRunChileno("")).toBeFalse();
  });

  it("acepta la K minúscula si el RUN es válido", () => {
    expect(validarRunChileno("40000000-k")).toBeTrue();
  });
});
