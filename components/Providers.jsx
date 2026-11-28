"use client";
import { AuthProvider } from "../context/AuthContext.jsx";
import Navbar from "./NavBar.jsx";

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <Navbar />
      {children}
    </AuthProvider>
  );
}
