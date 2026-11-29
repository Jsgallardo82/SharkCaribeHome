import './Judges.css'

export default function Judges() {
  return (
    <section id="jurados" className="judges">
      <div className="judges__glow" aria-hidden="true" />
      <div className="container judges__inner">
        <img
          src="/juradosfinal.jpeg"
          alt="Nuestros tiburones: jurados de la Gran Final"
          className="judges__poster"
        />
      </div>
    </section>
  )
}
