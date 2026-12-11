export default function Footer() {
  return <footer className="footer luxury-footer">
    <div className="footer-brand"><strong>Travel with Roshan</strong><p>Private journeys, authentic encounters, unforgettable Sri Lanka.</p></div>
    <div className="footer-links"><span>EXPLORE</span><a href="/#home">Home</a><a href="/#tours">Journeys</a><a href="/#about">Your guide</a><a href="#contact">Plan your trip</a></div>
    <div className="footer-links"><span>YOUR JOURNEY</span><p>Personally guided tours across Sri Lanka</p><a href="#contact">Send an inquiry →</a></div>
    <div className="footer-bottom">© {new Date().getFullYear()} Travel with Roshan. All rights reserved.</div>
  </footer>;
}
