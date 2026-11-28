"use client";
import Footer from "../../components/Footer.jsx";
const publicaciones = [
  {
    titulo: "Fiestas patrias aperradas",
    categoria: "Noticia",
    descripcion:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    imagen:
      "https://4knines.com/cdn/shop/articles/Important_Trail_Etiquette_You_Should_Know_When_Walking_Your_Dog_-_featured.jpg?v=1548138777",
    textoBoton: "Ver más información",
  },
  {
    titulo: "Consejos para adoptar en departamento",
    categoria: "Blog",
    descripcion:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia.",
    imagen:
      "https://i0.wp.com/post.healthline.com/wp-content/uploads/2019/05/Female_Smartphone_Walking_1296x728-header-1296x728.jpg?w=1155&h=1528",
    textoBoton: "Leer artículo",
  },
  {
    titulo: "La importancia de la vacunación y esterilización temprana",
    categoria: "Artículo",
    descripcion:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum.",
    imagen: null,
    textoBoton: "Ver más información",
  },
];

export default function Blogs() {
  return (
    <>
      <main className="container py-5">
        <div className="text-center mb-5">
          <h1 className="fw-bold">Blogs y noticias</h1>
          <p className="text-muted">
            Consejos, noticias y novedades para cuidar mejor a nuestros amigos
            peludos.
          </p>
        </div>

        <div className="row g-4">
          {publicaciones.map((publicacion) => (
            <div
              className="col-12 col-md-6 col-lg-4"
              key={publicacion.titulo}
            >
              <article className="card h-100 shadow-sm border-0">
                {publicacion.imagen ? (
                  <img
                    src={publicacion.imagen}
                    className="card-img-top"
                    alt={publicacion.titulo}
                    style={{ height: "230px", objectFit: "cover" }}
                  />
                ) : (
                  <div
                    className="bg-light d-flex align-items-center justify-content-center"
                    style={{ height: "230px" }}
                  >
                    <i className="bi bi-heart-pulse text-success display-1"></i>
                  </div>
                )}

                <div className="card-body d-flex flex-column p-4">
                  <span className="badge bg-success align-self-start mb-3">
                    {publicacion.categoria}
                  </span>

                  <h2 className="h5 fw-bold">{publicacion.titulo}</h2>

                  <p className="text-muted">{publicacion.descripcion}</p>

                  <button
                    type="button"
                    className="btn btn-outline-success mt-auto align-self-start"
                    onClick={() => alert("NO IMPLEMENTADO AÚN")}
                  >
                    {publicacion.textoBoton}
                  </button>
                </div>
              </article>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </>
  );
}
