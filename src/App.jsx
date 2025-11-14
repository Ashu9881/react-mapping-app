import React, { useState, useEffect } from 'react';
import profilesData from './data/sampleProfiles.js';
import ProfileCard from './components/ProfileCard.jsx';
import MapView from './components/MapView.jsx';
import clsx from 'clsx';
function AdminPanel({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { name:'', title:'', location:'', lat:'', lon:'', bio:'', avatar:'' });
  useEffect(() => setForm(initial || { name:'', title:'', location:'', lat:'', lon:'', bio:'', avatar:'' }), [initial]);
  function submit(e) {
    e.preventDefault();
    const ready = { ...form, lat: parseFloat(form.lat) || 0, lon: parseFloat(form.lon) || 0 };
    onSave(ready);
    setForm({ name:'', title:'', location:'', lat:'', lon:'', bio:'', avatar:'' });
  }
  return (
    <form className='admin' onSubmit={submit}>
      <input required value={form.name} onChange={e=>setForm({...form, name:e.target.value})} placeholder='Full name' />
      <input required value={form.title} onChange={e=>setForm({...form, title:e.target.value})} placeholder='Title' />
      <input required value={form.location} onChange={e=>setForm({...form, location:e.target.value})} placeholder='Location' />
      <input value={form.avatar} onChange={e=>setForm({...form, avatar:e.target.value})} placeholder='Avatar URL' />
      <div className='row'>
        <input value={form.lat} onChange={e=>setForm({...form, lat:e.target.value})} placeholder='Latitude' />
        <input value={form.lon} onChange={e=>setForm({...form, lon:e.target.value})} placeholder='Longitude' />
      </div>
      <textarea value={form.bio} onChange={e=>setForm({...form, bio:e.target.value})} placeholder='Short bio' />
      <div className='row'>
        <button className='btn primary' type='submit'>Save</button>
        <button type='button' className='btn' onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
export default function App() {
  const [profiles, setProfiles] = useState(() => {
    try { const raw = localStorage.getItem('profiles_v2'); return raw ? JSON.parse(raw) : profilesData;
    } catch { return profilesData; }
  });
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [mapProfile, setMapProfile] = useState(null);
  const [adminMode, setAdminMode] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loadingMap, setLoadingMap] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => localStorage.setItem('profiles_v2', JSON.stringify(profiles)), [profiles]);
  function filtered() {
    const q = query.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter(p => (p.name + ' ' + p.location + ' ' + p.title).toLowerCase().includes(q));
  }
  function showMapFor(p) {
    setError('');
    setLoadingMap(true);
    setMapProfile(null);
    setTimeout(() => {
      if (!p || (p.lat === 0 && p.lon === 0)) {
        setError('Location not available for this profile');
        setLoadingMap(false);
        return;
      }
      setMapProfile(p);
      setLoadingMap(false);
    }, 700);
  }
  function addOrUpdate(form) {
    if (editing) {
      setProfiles(prev => prev.map(x => x.id === editing.id ? { ...x, ...form } : x));
      setEditing(null);
    } else {
      const id = Date.now();
      setProfiles(prev => [{ id, ...form }, ...prev]);
    }
    setAdminMode(false);
  }
  function startEdit(p) { setEditing(p); setAdminMode(true); }
  function removeProfile(id) {
    setProfiles(prev => prev.filter(p => p.id !== id));
    if (selected && selected.id === id) setSelected(null);
    if (mapProfile && mapProfile.id === id) setMapProfile(null);
  }
  return (
    <div className='wrap'>
      <header className='top'>
        <div className='title'>Profiles</div>
        <div className='controls'>
          <input placeholder='Search name, title or location' value={query} onChange={e=>setQuery(e.target.value)} />
          <button className='btn' onClick={()=>{setAdminMode(m=>!m); setEditing(null);}}>Admin</button>
        </div>
      </header>
      <main className='main'>
        <section className='list'>
          {filtered().map(p => <ProfileCard key={p.id} item={p} onSelect={setSelected} onShowMap={showMapFor} onEdit={startEdit} onDelete={removeProfile} />)}
          {filtered().length === 0 && <div className='empty'>No profiles found</div>}
        </section>
        <aside className='aside'>
          <div className='panel'>
            {mapProfile ? <MapView profile={mapProfile} loading={loadingMap} onError={setError} /> : <div className='placeholder'>Click Summary to view location on map</div>}
            {error && <div className='error'>{error}</div>}
          </div>
          <div className='panel'>
            {selected ? (
              <div className='details'>
                <img src={selected.avatar} className='large' alt='' />
                <div className='dname'>{selected.name}</div>
                <div className='dsub'>{selected.title} • {selected.location}</div>
                <div className='dbio'>{selected.bio}</div>
                <div className='row'>
                  <button className='btn' onClick={()=>showMapFor(selected)}>Show on map</button>
                </div>
              </div>
            ) : <div className='placeholder'>Select a profile to see details</div>}
          </div>
          <div className='panel stats'>
            <div className='stat'>Profiles <div className='num'>{profiles.length}</div></div>
            <div className='stat'>Locations <div className='num'>{new Set(profiles.map(p=>p.location)).size}</div></div>
          </div>
          {adminMode && <div className='panel'><AdminPanel initial={editing} onSave={addOrUpdate} onCancel={()=>{setAdminMode(false); setEditing(null);}} /></div>}
        </aside>
      </main>
    </div>
  );
}
