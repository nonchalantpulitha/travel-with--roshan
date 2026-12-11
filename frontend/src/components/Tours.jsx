import { useState } from 'react';
import { imageUrl } from './ImageUploader.jsx';
export default function Tours({tours,loading,error,selectTour}) {
 const [category,setCategory]=useState('All');
 const photo=(value,alt)=> <img src={imageUrl(value)} alt={alt} loading="lazy" onError={e=>{if(!e.currentTarget.src.endsWith('/images/sigiriya.jpg'))e.currentTarget.src='/images/sigiriya.jpg';}}/>;
 const enquire=t=>{selectTour(t._id);requestAnimationFrame(()=>document.getElementById('contact')?.scrollIntoView());};

 return <section className="section" id="tours"><p className="eyebrow">EXPLORE THE ISLAND</p><h2>Journeys worth remembering.</h2><p className="section-intro">Discover our signature itineraries or design your own escape.</p><div className="tour-filters">{['All','Culture','Wildlife','Hill Country','Coast','Custom'].map(c=><button type="button" key={c} aria-pressed={category===c} className="button secondary" onClick={()=>setCategory(c)}>{c}</button>)}</div>{loading&&<p>Loading tours…</p>}{error&&<p role="alert">{error}</p>}{!loading&&!error&&!tours.filter(t=>category==='All'||t.category===category).length&&<p>No journeys in this category yet.</p>}<div className="tour-grid">{tours.filter(t=>category==='All'||t.category===category).map(t=><article className="tour-card" key={t._id}>{photo(t.image,t.title)}<div className="card-content"><span className="pill">{t.category}</span><h3>{t.title}</h3><p>{t.description}</p><p className="meta">{t.destinations} · {t.duration}</p>{t.priceUSD!=null&&<strong>From USD {t.priceUSD.toLocaleString()}</strong>}<a className="button" href={`/journeys/${encodeURIComponent(t._id)}`}>View full itinerary</a><button className="button secondary" onClick={()=>enquire(t)}>Enquire now</button></div></article>)}</div></section>;
}
