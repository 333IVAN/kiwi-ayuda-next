"use client";

import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export const ROL_ADMIN = "ROLE_ADMIN";
export const ROL_USUARIO = "ROLE_USER";
export const ROL_VOLUNTARIOC = "ROLE_VOLUNTARIOC";
export const ROL_INVITADO = "ROLE_INVITADO";

function decodificarToken(token) {
  try {
    const partes = token.split(".");

    if (partes.length !== 3) {
      throw new Error("Token inválido");
    }

    const payloadBase64 = partes[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const payloadBytes = Uint8Array.from(
      atob(payloadBase64),
      caracter => caracter.charCodeAt(0)
    );

    return JSON.parse(new TextDecoder().decode(payloadBytes));
  } catch (error) {
    throw new Error("No fue posible interpretar el token.");
  }
}

function prepararSesion(datosUsuario) {
  if (!datosUsuario.token) {
    return datosUsuario;
  }

  const claims = decodificarToken(datosUsuario.token);

  if (claims.exp && claims.exp * 1000 <= Date.now()) {
    throw new Error("La sesión ha expirado.");
  }

  return {
    ...datosUsuario,
    rut: claims.sub,
    roles: Array.isArray(claims.roles) ? claims.roles : [],
  };
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  useEffect(() => {
    try {
      const guardado = localStorage.getItem("kiwi_sesion");

      if (guardado) {
        const datosUsuario = JSON.parse(guardado);
        const sesion = prepararSesion(datosUsuario);

        setUsuario(sesion);
        localStorage.setItem("kiwi_sesion", JSON.stringify(sesion));
      }
    } catch (error) {
      localStorage.removeItem("kiwi_sesion");
      setUsuario(null);
    } finally {
      setCargandoSesion(false);
    }
  }, []);

  const iniciarSesion = (datosUsuario) => {
    const sesion = prepararSesion(datosUsuario);

    localStorage.setItem("kiwi_sesion", JSON.stringify(sesion));
    setUsuario(sesion);
  };

  const cerrarSesion = () => {
    localStorage.removeItem("kiwi_sesion");
    setUsuario(null);
  };

  const tieneRol = (rol) => {
    return usuario?.roles?.includes(rol) ?? false;
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargandoSesion,
        iniciarSesion,
        cerrarSesion,
        tieneRol,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
