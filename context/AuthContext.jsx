"use client";

import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export const ROL_ADMIN = 1;
export const ROL_USUARIO = 3;
export const ROL_INVITADO = 4;

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const guardado = localStorage.getItem("kiwi_sesion");
    setUsuario(guardado ? JSON.parse(guardado) : null);
  }, []);

  const iniciarSesion = (datosUsuario) => {
    localStorage.setItem("kiwi_sesion", JSON.stringify(datosUsuario));
    setUsuario(datosUsuario);
  };

  const cerrarSesion = () => {
    localStorage.removeItem("kiwi_sesion");
    setUsuario(null);
  };

  const tieneRol = (rolId) => {
    return usuario?.roles?.includes(rolId) ?? false;
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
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
