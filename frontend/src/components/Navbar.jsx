import { useState, useEffect } from 'react';
export default function Navbar({ admin }) {
  const [open,setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const update = () => setScrolled(window.scrollY > 60); update(); window.addEventListener("scroll", update, {passive:true}); return () => window.removeEventListener("scroll", update); }, []);
  return <header className={`navbar ${scrolled || open ? "scrolled" : ""}`}>
    <a className="brand" href="/"><span className="brand-monogram">RI</span><span className="brand-copy">TRAVEL WITH ROSHAN<small>PRIVATE JOURNEYS · SRI LANKA</small></span></a>
    {admin ? <a href="/" className="button secondary">View website</a> : <>
      <button className="mobile-menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close ✕':'Menu ☰'}</button>
      <nav className={open?'nav-open':''} aria-label="Main navigation" onClick={()=>setOpen(false)}>
        <a href="/#home">Home</a><a href="/#tours">Journeys</a><a href="/#about">Your guide</a><a href="#contact">Contact</a><a className="button" href="#contact">Plan your trip</a>
      </nav>
    </>}
  </header>;
}
