import ImageUploader from '../components/ImageUploader.jsx';
import { useEffect, useState } from 'react';
import { api } from '../api.js';

const initialTour = { title: '', description: '', duration: '', category: 'Culture', destinations: '', priceUSD: '', image: '/images/sigiriya.jpg', active: true,locations: [],
inclusions: [],
exclusions: [] };
const categories = ['Culture', 'Wildlife', 'Hill Country', 'Coast', 'Custom'];
const statuses = ['New', 'Contacted', 'Confirmed', 'Cancelled'];

export default function Admin() {
  // The access token stays in memory. Refreshing the page requires login again.
  const [token, setToken] = useState('');
  const [tours, setTours] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [form, setForm] = useState(initialTour);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploads,setUploads]=useState(0);
  const onBusy = flag => setUploads(n=>n+(flag?1:-1));

  function logout() { setToken(''); setTours([]); setInquiries([]); setEditing(null); setForm(initialTour); setNotice(''); }
  function handleError(e) { if (e.status === 401) logout(); setError(e.message); }
  async function refresh(currentToken) {
    const [a, b] = await Promise.all([api('/tours/all', { token: currentToken }), api('/inquiries', { token: currentToken })]);
    setTours(a); setInquiries(b);
  }
  useEffect(() => {
    if (!token) return;
    refresh(token).catch(handleError);
  }, [token]);

  async function login(e) {
    e.preventDefault(); setBusy(true); setError('');
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try { const data = await api('/admin/login', { method: 'POST', body }); setToken(data.token); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  function change(e) { const { name, value, type, checked } = e.target; setForm(old => ({ ...old, [name]: type === 'checkbox' ? checked : value })); }
  function beginEdit(tour) { setEditing(tour._id); setForm({ ...initialTour, ...tour, priceUSD: tour.priceUSD ?? '' }); }
  function resetForm() { setEditing(null); setForm(initialTour); }

  async function save(e) {
    e.preventDefault(); if(uploads)return; setBusy(true); setError(''); setNotice('');
    try {
      await api(editing ? `/tours/${editing}` : '/tours', { method: editing ? 'PUT' : 'POST', body: { ...form, priceUSD: form.priceUSD === '' ? null : Number(form.priceUSD) }, token });
      setNotice(editing ? 'Tour updated.' : 'Tour created.'); resetForm(); await refresh(token);
    } catch (e) { handleError(e); } finally { setBusy(false); }
  }

  async function remove(id) {
    if (!window.confirm('Delete this tour? This cannot be undone.')) return;
    setError(''); setNotice(''); setBusy(true);
    try { await api(`/tours/${id}`, { method: 'DELETE', token }); if (editing === id) resetForm(); await refresh(token); setNotice('Tour deleted.'); }
    catch (e) { handleError(e); } finally { setBusy(false); }
  }

  async function updateStatus(id, status) {
    setBusy(true); setError(''); setNotice('');
    try { await api(`/inquiries/${id}/status`, { method: 'PATCH', body: { status }, token }); await refresh(token); setNotice('Inquiry status updated.'); }
    catch (e) { handleError(e); } finally { setBusy(false); }
  }

  if (!token) return <main className="login"><h1>Guide login</h1><p>Private administration area.</p><form className="form" onSubmit={login}><label>Email<input name="email" type="email" autoComplete="username" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label><button className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>{error && <p role="alert" className="notice error">{error}</p>}</form></main>;

function addLocation() {
  setForm((previous) => ({
    ...previous,
    locations: [
      ...(previous.locations || []),
      {
        name: "",
        day: "",
        description: "",
        image: "", clientId: Date.now().toString(36) + Math.random().toString(36).slice(2)
      }
    ]
  }));
}

function updateLocation(index, field, value) {
  setForm((previous) => ({
    ...previous,
    locations: previous.locations.map((location, i) =>
      i === index
        ? { ...location, [field]: value }
        : location
    )
  }));
}

function removeLocation(index) {
  setForm((previous) => ({
    ...previous,
    locations: previous.locations.filter((_, i) => i !== index)
  }));
}

  return <main className="dashboard"><div className="dashboard-heading"><div><p className="eyebrow green">PRIVATE ADMINISTRATION</p><h1>Travel with Roshan - dashboard</h1></div><button className="button secondary" onClick={logout}>Log out</button></div>
    <div className="stats"><div><small>Published tours</small><strong>{tours.filter(t => t.active).length}</strong></div><div><small>New inquiries</small><strong>{inquiries.filter(i => i.status === 'New').length}</strong></div><div><small>Confirmed trips</small><strong>{inquiries.filter(i => i.status === 'Confirmed').length}</strong></div></div>
    {error && <p role="alert" className="notice error">{error}</p>}{notice && <p role="status" className="notice success">{notice}</p>}
    <section className="admin-panel"><h2>{editing ? 'Edit tour' : 'Add new tour'}</h2><form className="form" onSubmit={save}>
      <div className="form-row"><label>Tour name<input name="title" value={form.title} onChange={change} maxLength="100" required /></label><label>Category<select name="category" value={form.category} onChange={change}>{categories.map(c => <option key={c}>{c}</option>)}</select></label></div>
      <label>Description<textarea name="description" rows="3" value={form.description} onChange={change} maxLength="1500" required /></label>
      <div className="form-row"><label>Duration<input name="duration" value={form.duration} onChange={change} required maxLength="80" /></label><label>Price in USD (optional)<input name="priceUSD" type="number" min="0" step="0.01" value={form.priceUSD} onChange={change} /></label></div>
      <label>Destinations<input name="destinations" value={form.destinations} onChange={change} maxLength="300" required /></label><fieldset disabled={busy || uploads>0}><ImageUploader label="Main tour photograph" value={form.image} token={token} onBusy={onBusy} onChange={image=>setForm(f=>({...f,image}))}/>
<h3>Day-by-day itinerary</h3>{(form.locations||[]).map((loc,i)=><div className="location-editor" key={loc.clientId||loc._id||i}><h4>Stop {i+1}</h4><label>Day<input value={loc.day||''} onChange={e=>updateLocation(i,'day',e.target.value)}/></label><label>Destination<input required maxLength={100} value={loc.name} onChange={e=>updateLocation(i,'name',e.target.value)}/></label><label>Description<textarea required maxLength={1500} value={loc.description} onChange={e=>updateLocation(i,'description',e.target.value)}/></label><ImageUploader label="Destination photograph" value={loc.image} token={token} onBusy={onBusy} onChange={v=>updateLocation(i,'image',v)}/><div className="actions">{[-1,1].map(d=><button key={d} type="button" className="button secondary" disabled={i+d<0||i+d>=form.locations.length} onClick={()=>setForm(f=>{const a=[...f.locations];[a[i],a[i+d]]=[a[i+d],a[i]];return {...f,locations:a};})}>{d<0?'Move up':'Move down'}</button>)}<button type="button" className="button danger" onClick={()=>removeLocation(i)}>Remove</button></div></div>)}<button type="button" className="button secondary" onClick={addLocation}>+ Add destination</button>
{['inclusions','exclusions'].map(k=><label key={k}>{k} (one per line)<textarea rows={4} value={(form[k]||[]).join('\n')} onChange={e=>setForm(f=>({...f,[k]:e.target.value.split('\n')}))}/></label>)}</fieldset>{uploads>0&&<p>Uploading photograph…</p>}
      <label className="check"><input name="active" type="checkbox" checked={form.active} onChange={change} /> Publish tour on website</label><div className="actions"><button className="button" disabled={busy || uploads>0}>{editing ? 'Save changes' : 'Create tour'}</button>{editing && <button type="button" disabled={uploads>0} className="button secondary" onClick={resetForm}>Cancel edit</button>}</div>
    </form></section>
    <section className="admin-panel"><h2>Manage tours</h2>{!tours.length && <p>No tours yet.</p>}<div className="table-wrap"><table><thead><tr><th>Tour</th><th>Category</th><th>Published</th><th>Actions</th></tr></thead><tbody>{tours.map(t => <tr key={t._id}><td>{t.title}</td><td>{t.category}</td><td>{t.active ? 'Yes' : 'No'}</td><td><div className="actions"><button className="button secondary" disabled={busy || uploads>0} onClick={() => beginEdit(t)}>Edit</button><button className="button danger" disabled={busy} onClick={() => remove(t._id)}>Delete</button></div></td></tr>)}</tbody></table></div></section>
    <section className="admin-panel">
  <h2>Customer inquiries</h2>

  {!inquiries.length && <p>No inquiries yet.</p>}

  <div className="inquiry-grid">

    {inquiries.map(i => (

      <article key={i._id} className="inquiry">

        <h3>{i.name}</h3>

        <p><strong>Nationality:</strong> {i.country}</p>

        <p><strong>Tour:</strong> {i.tourTitle}</p>

        <p><strong>Arrival:</strong> {i.arrivalDate}</p>

        <p>
          <strong>Departure:</strong>{" "}
          {i.departureDate || "Not specified"}
        </p>

        <p>
          <strong>Duration:</strong>{" "}
          {i.stayDays ? `${i.stayDays} days` : "Not specified"}
        </p>

        <p>
          <strong>Total Travellers:</strong> {i.travellers}
        </p>

        <p>
          <strong>Adults:</strong> {i.adults ?? "Not specified"}
        </p>

        <p>
          <strong>Children:</strong> {i.children ?? "Not specified"}
        </p>

        <p>
          <strong>Rooms:</strong> {i.rooms ?? "Not specified"}
        </p>

        <p>
          <strong>Accommodation:</strong>{" "}
          {i.accommodation || "Not specified"}
        </p>

        <p>
          <strong>Travel Interests:</strong>{" "}
          {i.interests?.length
            ? i.interests.join(", ")
            : "Not specified"}
        </p>

        <p>
          <strong>Email:</strong>{" "}
          <a href={`mailto:${i.email}`}>{i.email}</a>
        </p>

        <p>
          <strong>WhatsApp:</strong> {i.phone || "Not provided"}
        </p>

        <p>
          <strong>Additional Requirements:</strong>{" "}
          {i.message || "None"}
        </p>

        <label>
          Status

          <select
            disabled={busy}
            value={i.status}
            onChange={e => updateStatus(i._id, e.target.value)}
          >

            {statuses.map(s => (
              <option key={s}>{s}</option>
            ))}

          </select>

        </label>

      </article>

    ))}

  </div>

</section>
  </main>;
}
