
import { createRequire } from "node:module";
import { JSDOM } from "jsdom";
import React from "react";
import { createRoot } from "react-dom/client";

const require = createRequire(import.meta.url);

require("@babel/register").default({
  extensions: [".js", ".jsx"],
  ignore: [/node_modules/],
  configFile: "./babel.config.json",
});

const AuthProvider =
  require("../../context/AuthContext.jsx").AuthProvider;

describe("Formulario de adopción", () => {
  let dom;
  let contenedor;
  let root;
  let Mascotas;
  let almacenamiento;
  let alertaSpy;

  beforeAll(() => {
    Mascotas = require("../../app/mascotas/page.jsx").default;
  });

  beforeEach(() => {
    dom = new JSDOM(
      "<!DOCTYPE html><html><body><div id='root'></div></body></html>",
      { url: "http://localhost" }
    );

    global.window = dom.window;
    global.document = dom.window.document;
    global.HTMLElement = dom.window.HTMLElement;
    global.IS_REACT_ACT_ENVIRONMENT = true;

    global.HTMLElement.prototype.scrollIntoView = () => {};

    almacenamiento = {};

    global.localStorage = {
      getItem: (clave) => almacenamiento[clave] ?? null,
      setItem: (clave, valor) => {
        almacenamiento[clave] = String(valor);
      },
      removeItem: (clave) => {
        delete almacenamiento[clave];
      },
      clear: () => {
        almacenamiento = {};
      },
    };

    alertaSpy = jasmine.createSpy("alert");
    global.alert = alertaSpy;
    global.window.alert = alertaSpy;

    contenedor = document.getElementById("root");
    root = createRoot(contenedor);
  });

  afterEach(async () => {
    if (root) {
      await React.act(async () => {
        root.unmount();
      });
    }

    dom?.window.close();

    delete global.alert;
    delete global.localStorage;
    delete global.window;
    delete global.document;
    delete global.HTMLElement;
    delete global.IS_REACT_ACT_ENVIRONMENT;
  });

  function renderizarMascotas() {
    return React.act(async () => {
      root.render(
        React.createElement(
          AuthProvider,
          null,
          React.createElement(Mascotas)
        )
      );
    });
  }

  async function seleccionarMascota() {
    const botonAdoptar = Array.from(
      contenedor.querySelectorAll("button")
    ).find((boton) => boton.textContent.trim() === "Adoptar");

    expect(botonAdoptar).toBeDefined();

    await React.act(async () => {
      botonAdoptar.dispatchEvent(
        new dom.window.MouseEvent("click", { bubbles: true })
      );
    });

    return botonAdoptar;
  }

  it("debería exportar el componente Mascotas", () => {
    expect(typeof Mascotas).toBe("function");
  });

  it("debería renderizar la página de mascotas", async () => {
    await renderizarMascotas();

    expect(document.body.textContent).toContain("Mascotas");
  });

  it("debería mostrar el formulario al seleccionar una mascota", async () => {
    await renderizarMascotas();
    await seleccionarMascota();

    expect(contenedor.querySelector("#run")).not.toBeNull();
    expect(contenedor.querySelector("#fechaNacimiento")).not.toBeNull();
    expect(contenedor.querySelector("#correoSolicitante")).not.toBeNull();
  });

  it("no debería guardar una solicitud si el RUN es inválido", async () => {
    await renderizarMascotas();
    await seleccionarMascota();

    const formulario = contenedor.querySelector("form");
    expect(formulario).not.toBeNull();

    await React.act(async () => {
      formulario.dispatchEvent(
        new dom.window.Event("submit", {
          bubbles: true,
          cancelable: true,
        })
      );
    });

    expect(alertaSpy).toHaveBeenCalledWith(
      "Ingresa un RUN chileno válido."
    );

    expect(
      global.localStorage.getItem("kiwi_solicitudes")
    ).toBeNull();
  });

  it("debería guardar una solicitud si el RUN es válido", async () => {
    // Crear una sesión de prueba antes de renderizar React.
    global.localStorage.setItem(
      "kiwi_sesion",
      JSON.stringify({
        rut: "11111111",
        dv: "1",
        fechaNacimiento: "2000-01-01",
        pnombre: "Juan",
        snombre: "Pedro",
        appaterno: "Pérez",
        apmaterno: "González",
        correo: "juan@example.com",
        roles: [3],
      })
    );

    await renderizarMascotas();

    const botonAdoptar = await seleccionarMascota();
    const tarjeta = botonAdoptar.closest(".card");
    const nombreMascota = tarjeta.querySelector("h3").textContent;

    const run = contenedor.querySelector("#run");
    expect(run).not.toBeNull();

    // Comprobar que el usuario de prueba recibió un RUN válido.
    expect(run.value.replace(/[.-]/g, "").toUpperCase()).toBe(
      "111111111"
    );

    const formulario = contenedor.querySelector("form");
    expect(formulario).not.toBeNull();

    await React.act(async () => {
      formulario.dispatchEvent(
        new dom.window.Event("submit", {
          bubbles: true,
          cancelable: true,
        })
      );
    });

    const datosGuardados =
      global.localStorage.getItem("kiwi_solicitudes");

    expect(datosGuardados).not.toBeNull();

    const solicitudesGuardadas = JSON.parse(datosGuardados);

    expect(solicitudesGuardadas.length).toBe(1);
    expect(solicitudesGuardadas[0].run).toBe(run.value);
    expect(solicitudesGuardadas[0].nombreMascota).toBe(nombreMascota);
    expect(solicitudesGuardadas[0].estado).toBe("Pendiente");
    expect(alertaSpy).not.toHaveBeenCalled();
  });
});
