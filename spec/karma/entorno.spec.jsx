import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe("Entorno de pruebas React", () => {
  let contenedor;
  let root;

  beforeEach(() => {
    contenedor = document.createElement("div");
    document.body.appendChild(contenedor);
    root = createRoot(contenedor);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    contenedor.remove();
  });

  it("renderiza un componente React", () => {
    function ComponentePrueba() {
      return <h1>Kiwi Ayuda</h1>;
    }

    act(() => {
      root.render(<ComponentePrueba />);
    });

    expect(contenedor.querySelector("h1").textContent)
      .toBe("Kiwi Ayuda");
  });
});