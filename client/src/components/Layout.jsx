import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";

function Layout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const hideFooter = /^\/admin(\/|$)|^\/coordinator\/(dashboard|profile|events)(\/|$)/.test(location.pathname);

  function scrollToTop() {
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname !== "/" || !location.hash) return;
    const sectionId = location.hash.replace("#", "");
    const node = document.getElementById(sectionId);
    if (!node) return;
    requestAnimationFrame(() => {
      node.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [location.pathname, location.hash]);

  return (
    <>
      <header className="site-header">
        <nav className="nav container">
          <Link to="/" className="brand" onClick={scrollToTop}>
            TechFest Nexus
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
          <div className={`nav-links ${menuOpen ? "open" : ""}`}>
            <Link to="/" onClick={scrollToTop}>
              Home
            </Link>
            <Link to="/#about">About</Link>
            <NavLink to="/events">Events</NavLink>
            <Link to="/#contact">Contact Us</Link>
          </div>
        </nav>
      </header>

      <Outlet />

      {!hideFooter && (
        <footer className="site-footer">
          <div className="container">
            <div className="footer-grid">
              <div className="footer-brand-block">
                {/* <div className="footer-logo-mark">&lt;/&gt;</div> */}
                <h3>TechFest Nexus</h3>
                <p>TechFest Nexus - Where passionate developers come together to innovate, learn, and build the future of technology.</p>
              </div>
              <div>
                <h3>Quick Links</h3>
                <div className="footer-links">
                  <Link to="/" onClick={scrollToTop}>Home</Link>
                  <Link to="/#about">About</Link>
                  <NavLink to="/events">Events</NavLink>
                  <Link to="/#contact">Contact</Link>
                </div>
              </div>
              <div className="footer-cta-block">
                <h3>Add Event</h3>
                <p>Want to create and publish a new event? Login/Register as coordinator first.</p>
                <Link className="btn" to="/coordinator/auth">Add Event</Link>
              </div>
            </div>
          </div>
        </footer>
      )}
    </>
  );
}

export default Layout;
