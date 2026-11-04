const equipoFundador = [
  {
    nombre: "José Perich",
    cargo: "Co fundador",
    imagen: "/img/jose.jpg",
    descripcion:
      "Licenciado en educación diferencial y activista por los derechos de las personas autistas. Fundador del Colectivo Autismo Chile y cofundador de Centro Divergente.",
  },
  {
    nombre: "Marjorie Barrera",
    cargo: "Co fundadora",
    imagen: "/img/marjorie.jpg",
    descripcion:
      "Educadora diferencial, diplomada en inclusión educativa y cofundadora de Centro Divergente.",
  },
];

function QuienesSomos() {
  return (
    <main className="about-page">
      <section className="about-intro">
        <p className="about-eyebrow">Centro de diagnóstico y apoyo al neurodesarrollo</p>
        <h1>
          Más allá del diagnóstico, <span>las personas.</span>
        </h1>
        <p className="about-lead">
          Somos un centro especializado en evaluación diagnóstica y acompañamiento
          de personas autistas, desde los 18 meses y durante todo el ciclo vital.
          Trabajamos desde una perspectiva interdisciplinaria, social y de derechos.
        </p>
      </section>

      <section className="about-story">
        <div>
          <h2>Nuestra historia</h2>
          <p>
            Divergente nació de una necesidad concreta: responder a las personas
            y familias que buscaban orientación y evaluaciones especializadas en
            autismo. Nuestras raíces están en el trabajo comunitario, la defensa
            de derechos y el apoyo mutuo.
          </p>
        </div>
        <div>
          <h2>Nuestra forma de comprender la evaluación</h2>
          <p>
            Entendemos la evaluación como un proceso para conocer y comprender a
            cada persona, su historia, sus características y sus necesidades de
            apoyo. Buscamos aportar información significativa que oriente
            decisiones y contribuya a su calidad de vida.
          </p>
        </div>
      </section>

      <section className="about-principles" aria-labelledby="principles-title">
        <h2 id="principles-title">Nuestros principios</h2>
        <ul>
          <li>Respeto a la diversidad humana</li>
          <li>Enfoque de derechos</li>
          <li>Acompañamiento integral</li>
          <li>Horizontalidad y escucha activa</li>
          <li>Trabajo interdisciplinario</li>
        </ul>
      </section>

      <section className="about-team" aria-labelledby="team-title">
        <p className="about-eyebrow">Las personas detrás de Divergente</p>
        <h2 id="team-title">Equipo fundador</h2>
        <div className="team-cards">
          {equipoFundador.map((profesional) => (
            <article className="team-card" key={profesional.nombre}>
              <img src={profesional.imagen} alt={`Retrato de ${profesional.nombre}`} />
              <div className="team-card-content">
                <p className="team-card-role">{profesional.cargo}</p>
                <h3>{profesional.nombre}</h3>
                <p>{profesional.descripcion}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="about-contact">
        <h2>Conversemos</h2>
        <p>Evaluación y acompañamiento especializado en autismo y neurodesarrollo.</p>
        <a href="tel:+56959282351">+56 9 5928 2351</a>
        <p>Av. Providencia 2315, Providencia, Región Metropolitana</p>
        <a href="https://www.instagram.com/centro_divergente/" target="_blank" rel="noreferrer">
          @centro_divergente
        </a>
        <div className="about-map">
          <iframe
            title="Ubicación de Centro Divergente en Providencia"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3330.0934393419834!2d-70.6125592074313!3d-33.42080820481867!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9662cf68f0f9bacb%3A0xd0ad951d78a81a84!2sAv.%20Providencia%202315%2C%20Providencia%2C%20Regi%C3%B3n%20Metropolitana!5e0!3m2!1ses-419!2scl!4v1737147383769!5m2!1ses-419!2scl"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </main>
  );
}

export default QuienesSomos;
