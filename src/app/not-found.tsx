import Link from 'next/link';

/** The 404, in the light look and inside the shared layout (solid header). */
export default function NotFound() {
  return (
    <section className="not-found section">
      <div className="shell">
        <h1 className="not-found__title">Esta página no existe</h1>
        <p className="not-found__text">Puede que el enlace esté mal escrito o que la página ya no esté.</p>
        <Link className="btn btn--primary" href="/">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}
