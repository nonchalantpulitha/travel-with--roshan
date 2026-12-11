import { useState } from 'react';
const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
export function imageUrl(value) { return value?.startsWith('/uploads/') ? new URL(value, new URL(base, window.location.origin)).href : value || '/images/sigiriya.jpg'; }
export default function ImageUploader({value,onChange,token,label,onBusy}) {
 const [error,setError]=useState('');
 async function upload(e) { const file=e.target.files?.[0]; e.target.value=''; if(!file)return; setError(''); if(file.size>5*1024*1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)){setError('Choose JPG, PNG or WebP under 5 MB.');return;} onBusy(true); try { const r=await fetch(base+'/uploads',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':file.type},body:file}); const data=await r.json(); if(!r.ok)throw Error(data.message||'Upload failed'); onChange(data.imageUrl); }catch(e){setError(e.message);}finally{onBusy(false);} }
 return <div className="image-editor"><label>{label}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload}/></label><label>Or image URL / path<input value={value||''} onChange={e=>onChange(e.target.value)}/></label>{error&&<p role="alert">{error}</p>}<img src={imageUrl(value)} alt="Image preview"/></div>;
}
