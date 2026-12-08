import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, BookOpen, FlaskConical, Menu, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const reduced = useReducedMotion();
  const previousPath = useRef(location.pathname);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useLayoutEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 650);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  return <>
    <header className="site-header"><div className="header-inner">
      <Link to="/" className="brand" aria-label="XR Lab home"><span className="brand-symbol">X<span>R</span></span><span className="brand-name">LAB<span> / UNIVERSITY RESEARCH</span></span></Link>
      <nav className={open ? 'main-nav open' : 'main-nav'} aria-label="Main navigation"><NavLink to="/curriculum">Curriculum</NavLink><NavLink to="/dashboard">My learning</NavLink><NavLink to="/notebook">Research notebook</NavLink></nav>
      <Link className="header-cta" to="/lesson/introduction-to-immersive-technologies">Enter the lab <ArrowUpRight size={16}/></Link>
      <button className="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    </div></header>
    <motion.main id="main" key={location.pathname} aria-busy={loading} initial={reduced ? false : { opacity: .85 }} animate={{ opacity: 1 }} transition={{ duration: .28 }}>{children}</motion.main>
    <footer className="site-footer"><div className="footer-grid"><div><div className="footer-brand">XR<span>LAB</span></div><p>Explore space. Question assumptions.<br/>Build with evidence.</p></div><div><span className="footer-label">EXPLORE</span><Link to="/curriculum"><BookOpen size={15}/> Curriculum</Link><Link to="/notebook"><FlaskConical size={15}/> Research notebook</Link></div><div><span className="footer-label">THE PROGRAM</span><p>Four weeks of immersive learning for a nine-member university research team.</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} XR Lab</span><span>Built for curious minds.</span></div></footer>
    <AnimatePresence>{loading && <motion.div className="navigation-loader" role="status" aria-label="Opening XR Lab page" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
      <div className="navigation-loader-content"><div className="navigation-loader-mark" aria-hidden="true">X<span>R</span></div><div className="navigation-loader-name">LAB</div><div className="navigation-loader-line" aria-hidden="true"><span/></div><p>OPENING THE LAB</p></div>
    </motion.div>}</AnimatePresence>
  </>;
}
