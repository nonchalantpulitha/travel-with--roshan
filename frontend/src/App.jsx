import FloatingSocials from "./components/FloatingSocials";
import { useEffect, useState } from 'react';
import { api } from './api.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Tours from './components/Tours.jsx';
import About from './components/About.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import Admin from './pages/Admin.jsx';
import JourneyDetail from './components/JourneyDetail.jsx';

function PublicSite() {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTour, selectTour] = useState('custom');
  useEffect(() => {
    let active = true;
    api('/tours').then(data => { if (active) setTours(data); }).catch(() => { if (active) setError('Tours are temporarily unavailable. Please try again later.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const journeyMatch = window.location.pathname.match(/^\/journeys\/([a-f0-9]{24})\/?$/i);
  const isJourney = window.location.pathname.startsWith('/journeys/');
  const journey = journeyMatch && tours.find(t => t._id === journeyMatch[1]);
  useEffect(() => {
    if (journey) { selectTour(journey._id); document.title = `${journey.title} | Travel with Roshan`; }
  }, [journey]);
  if (isJourney) return <><Navbar /><main className="journey-page">{loading ? <section className="section">Loading journey…</section> : error ? <section className="section" role="alert">{error} <a href="/#tours">Back to journeys</a></section> : journey ? <><JourneyDetail tour={journey} selectTour={selectTour}/><Contact {...{tours, selectedTour, selectTour}} /></> : <section className="section"><h1>Journey not found</h1><a href="/#tours">Explore all journeys</a></section>}</main><Footer /></>;
  return <><Navbar /><main><Hero /><section className="editorial-intro"><p className="eyebrow green">WELCOME TO THE ISLAND</p><h2>Some places stay with you <em>forever.</em></h2><p>From ancient kingdoms and mist-covered highlands to wild coastlines, experience Sri Lanka at your own pace, guided by local knowledge and genuine hospitality.</p></section><Tours {...{ tours, loading, error, selectTour }} /><About /><Contact {...{ tours, selectedTour, selectTour }} /></main><Footer /></>;
}


export default function App() {
  const isAdmin =
    window.location.pathname.replace(/\/$/, '') === '/admin';

  useEffect(() => {
    if (isAdmin) { const meta = document.createElement("meta"); meta.name = "robots"; meta.content = "noindex, nofollow"; document.head.appendChild(meta); document.title = "Private administration | Travel with Roshan"; return () => meta.remove(); }
  }, [isAdmin]);
  return isAdmin ? (
    <>
      <div className="private-header"><a href="/">Travel with Roshan · View website</a></div>
      <Admin />
    </>
  ) : (
    <>
      <PublicSite />
      <FloatingSocials />
    
    </>
  );
}
