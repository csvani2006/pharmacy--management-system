import { NavLink } from 'react-router-dom'

const navigationLinks = [
  { label: 'Home', path: '/' },
  { label: 'Medicines', path: '/medicines' },
  { label: 'Order Medicine', path: '/order' },
  { label: 'Order History', path: '/history' },
  { label: 'Batches', path: '/batches' },
]

function Navbar() {
  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <NavLink className="brand" to="/" end>
          <span className="brand-mark" aria-hidden="true">+</span>
          <span className="brand-name">Pharmacy Management System</span>
        </NavLink>
        <div className="nav-links">
          {navigationLinks.map((link) => (
            <NavLink
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
              end={link.path === '/'}
              key={link.path}
              to={link.path}
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  )
}

export default Navbar