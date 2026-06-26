import ScrollReveal from './ScrollReveal'

function IconStar() {
  return (
    <svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="26" fill="#FFF9D2" stroke="#FFEBCC" strokeWidth="2"/>
      <path d="M32 12l4.5 13.8h14.5l-11.7 8.5 4.5 13.8L32 39.6l-11.8 8.5 4.5-13.8L13 25.8h14.5z" fill="#FFD98C" stroke="#F0C060" strokeWidth="1.5" strokeLinejoin="round"/>
      <circle cx="32" cy="29" r="4" fill="#FFF9D2" opacity="0.7"/>
    </svg>
  )
}

function IconSword() {
  return (
    <svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="26" fill="#FFEBCC" stroke="#FFD9A8" strokeWidth="2"/>
      <path d="M22 44l10-28 10 28" stroke="#8CC0EB" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M32 16l2 6-2 2-2-2z" fill="#BFDDF0"/>
      <line x1="18" y1="38" x2="46" y2="38" stroke="#8CC0EB" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="32" cy="44" r="2.5" fill="#8CC0EB"/>
      <path d="M42 44l10-4-4 10z" fill="#BFDDF0" stroke="#8CC0EB" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  )
}

function IconHouse() {
  return (
    <svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="26" fill="#BFDDF0" stroke="#A8D0E8" strokeWidth="2"/>
      <path d="M14 38l18-18 18 18" fill="#FFEBCC" stroke="#F0C060" strokeWidth="2" strokeLinejoin="round"/>
      <rect x="20" y="38" width="24" height="16" rx="2" fill="#FFF9D2" stroke="#F0C060" strokeWidth="1.5"/>
      <rect x="28" y="42" width="8" height="12" rx="1.5" fill="#FFEBCC" stroke="#F0C060" strokeWidth="1"/>
      <circle cx="34" cy="48" r="1" fill="#F0C060"/>
      <rect x="22" y="41" width="5" height="5" rx="1" fill="#BFDDF0" stroke="#8CC0EB" strokeWidth="0.8"/>
      <rect x="37" y="41" width="5" height="5" rx="1" fill="#BFDDF0" stroke="#8CC0EB" strokeWidth="0.8"/>
      <path d="M32 20l2-5-2-1-2 1z" fill="#F0C060" opacity="0.8"/>
    </svg>
  )
}

function IconFlower() {
  return (
    <svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="26" fill="#FFF9D2" stroke="#FFEBCC" strokeWidth="2"/>
      <path d="M32 22c-6 0-8 4-8 4s2 4 8 4 8-4 8-4-2-4-8-4z" fill="#F4A6C0" stroke="#E88BA8" strokeWidth="1.5"/>
      <path d="M24 26c-4-2-8 0-8 0s0 6 4 6 4-2 4-2" fill="#F4A6C0" stroke="#E88BA8" strokeWidth="1.2"/>
      <path d="M40 26c4-2 8 0 8 0s0 6-4 6-4-2-4-2" fill="#F4A6C0" stroke="#E88BA8" strokeWidth="1.2"/>
      <path d="M28 30l4 14 4-14" stroke="#E88BA8" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
      <circle cx="32" cy="26" r="2" fill="#FFF9D2" opacity="0.6"/>
    </svg>
  )
}

function IconChat() {
  return (
    <svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="26" fill="#BFDDF0" stroke="#A8D0E8" strokeWidth="2"/>
      <path d="M16 20h24c2 0 4 2 4 4v14c0 2-2 4-4 4H28l-8 6v-6h-4c-2 0-4-2-4-4V24c0-2 2-4 4-4z" fill="#FFF9D2" stroke="#FFEBCC" strokeWidth="1.5"/>
      <circle cx="24" cy="31" r="2" fill="#F4A6C0"/>
      <circle cx="32" cy="31" r="2" fill="#8CC0EB"/>
      <circle cx="40" cy="31" r="2" fill="#FFD98C"/>
      <path d="M44 18h4c2 0 3 1.5 3 3v10c0 1.5-1 3-3 3h-2v4l-5-4" stroke="#FFEBCC" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
    </svg>
  )
}

const cards = [
  { Icon: IconStar, title: 'Race & Clan', text: "Lalafell — Dunesfolk. Small in stature, enormous in spirit! Don't let the size fool you~" },
  { Icon: IconSword, title: 'Main Role', text: 'Versatile adventurer who loves tackling Savage & Ultimate content. Every fight is a new adventure!' },
  { Icon: IconHouse, title: 'Home World', text: 'Tonberry — Elemental Data Center. You\'ll find me wandering around Limsa or relaxing at my FC house~' },
  { Icon: IconFlower, title: 'Hobbies', text: 'Glamour hunting, screenshot photography, and casual raiding!' },
]

export default function About() {
  return (
    <section className="about" id="about">
      <ScrollReveal><h2 className="section-title">About Me</h2></ScrollReveal>
      <ScrollReveal><div className="section-divider" /></ScrollReveal>

      <div className="about-grid">
        {cards.map((card) => (
          <ScrollReveal key={card.title}>
            <div className="about-card">
              <div className="icon"><card.Icon /></div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </div>
          </ScrollReveal>
        ))}

        <ScrollReveal className="about-full">
          <div className="about-card about-full">
            <div className="icon"><IconChat /></div>
            <h3>A Little Story</h3>
            <p>Just a smol bean exploring the vast world of Hydaelyn and beyond. I believe that the best moments in Eorzea are the ones shared with friends &mdash; whether it&apos;s clearing a tough raid, watching fireworks at the Gold Saucer, or simply sitting together under the stars. Every adventure, no matter how small, becomes a cherished memory. &#9835;</p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
