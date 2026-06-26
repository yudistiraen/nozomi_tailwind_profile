import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer>
      <p>Made with <span className="heart">&hearts;</span> from Nozomi Tailwind</p>
      {/* <p style={{ marginTop: '0.5rem' }}>
        <Link
          to="/spritesheet-tool"
          style={{
            color: 'var(--blue)',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.8rem',
            opacity: 0.7,
            transition: 'opacity 0.3s',
          }}
          onMouseOver={(e) => e.currentTarget.style.opacity = '1'}
          onMouseOut={(e) => e.currentTarget.style.opacity = '0.7'}
        >
          Sprite Sheet Tool
        </Link>
      </p> */}
      <p style={{ marginTop: '0.3rem', opacity: 0.6 }}>FINAL FANTASY XIV &copy; SQUARE ENIX CO., LTD.</p>
    </footer>
  )
}
