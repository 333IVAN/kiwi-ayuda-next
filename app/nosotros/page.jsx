import Footer from "../../components/Footer.jsx";
export default function Nosotros() {
  return (
    <>
      <main className="container py-5">
        <section className="text-center mb-5">
          <h1 className="display-4 fw-bold">Sobre Nosotros</h1>
          <p className="text-muted fs-5">
            Conoce más sobre nuestra misión y las personas que hacen posible este proyecto.
          </p>
        </section>

        <section className="card border-0 shadow-sm p-4 p-md-5 mb-5">
          <h2 className="fw-bold mb-3">Nuestra Misión</h2>

          <p className="text-secondary">
            Somos una fundación independiente dedicada a facilitar la adopción
            de mascotas sin hogar, conectando animales rescatados con familias
            comprometidas a brindarles una segunda oportunidad. Aceptamos
            donaciones de insumos para mantenernos vigentes en nuestra misión,
            ya que somos una fundación sin fines de lucro.
          </p>

          <div className="mt-3">
            <p className="mb-2">
              <i className="bi bi-envelope-fill text-success me-2"></i>
              <strong>Correo de contacto:</strong>{" "}
              <a href="mailto:contactokiwi@kiwiayuda.cl">
                contactokiwi@kiwiayuda.cl
              </a>
            </p>

            <p className="mb-0">
              <i className="bi bi-telephone-fill text-success me-2"></i>
              <strong>Teléfono:</strong>{" "}
              <a href="tel:+56912345678">+56 9 1234 5678</a>
            </p>
          </div>
        </section>

        <section className="mb-4">
          <h2 className="text-center fw-bold mb-4">Desarrolladores</h2>

          <div
            className="card border-0 shadow-sm p-4 text-center mx-auto"
            style={{ maxWidth: "450px" }}
          >
            <div className="mb-3">
              <i
                className="bi bi-person-circle text-success"
                style={{ fontSize: "3rem" }}
              ></i>
            </div>

            <h3 className="h5 fw-bold mb-2">Iván González</h3>
            <p className="text-muted mb-0">
              Estudiante de Ingeniería en Informática.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
