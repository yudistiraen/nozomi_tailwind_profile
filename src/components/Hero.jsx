export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-glow g1" />
      <div className="hero-glow g2" />

      <div className="hero-portrait">
        <span className="hero-sparkle">&#10022;</span>
        <span className="hero-sparkle">&#10023;</span>
        <span className="hero-sparkle">&#10022;</span>
        <span className="hero-sparkle">&#10023;</span>
        <img src="/Assets/ffxiv_20062026_182800_283.png" alt="Nozomi" />
      </div>

      <div className="hero-text">
        <h1>Nozomi Tailwind</h1>
        <p className="subtitle">Tiny Adventurer with Big Dreams &#10022;</p>
        <span className="server-tag">Elemental &mdash; Tonberry</span>
      </div>

      <div className="scroll-indicator">
        <span>scroll down</span>
        <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round">
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </div>
    </section>
  )
}
