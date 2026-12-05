import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { contact } from '../data/projects'
import { DifferenceCursor } from './DifferenceCursor'

const links = [
  { to: '/work', label: 'WORKS' },
  { to: '/lab', label: 'LAB' },
  { to: '/about', label: 'ABOUT' },
  { to: '/contact', label: 'CONTACT' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  return (
    <header className={`site-header${(location.pathname === '/' || location.pathname === '/work') ? ' site-header--home' : ''}`} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false) }}>
      <Link className="wordmark" to="/" onClick={() => setOpen(false)} aria-label="Talal Halawi, home">
        TALAL HALAWI
      </Link>
      <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(!open)}>
        {open ? 'CLOSE' : 'MENU'} <span>{open ? '−' : '+'}</span>
      </button>
      <nav id="primary-navigation" className={`nav ${open ? 'nav--open' : ''}`} aria-label="Main navigation">
        {links.map(({ to, label }) => (
          <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => isActive || (to === '/work' && location.pathname.startsWith('/project/')) ? 'active' : ''}>
            {label}<span className="nav-indicator">↗</span>
          </NavLink>
        ))}
      </nav>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div><h2>CONTACT</h2></div>
        <Link className="footer-contact-link" to="/contact">GET IN TOUCH</Link>
      </div>
      <div className="footer-bottom">
        <Link to="/" className="footer-name">TALAL HALAWI</Link>
        <span>© {new Date().getFullYear()} TALAL HALAWI</span>
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        {contact.instagram ? <a href={contact.instagram} target="_blank" rel="noreferrer">INSTAGRAM ↗</a> : <span>BASED IN THE NETHERLANDS</span>}
      </div>
    </footer>
  )
}

export function Layout({ children }) {
  return <><DifferenceCursor /><a className="skip-link" href="#main">Skip to content</a><Header /><main id="main">{children}</main><Footer /></>
}
