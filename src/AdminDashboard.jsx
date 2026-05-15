// === FILE: AdminDashboard.jsx ===
import React, { useState, useEffect, useRef } from 'react';
import { Calendar as CalendarIcon, MapPin, Plus, Trash2, LogOut, Lock, Mail, Rocket } from 'lucide-react';

const logoStyle = {
  fontFamily: 'var(--font-logo)', fontSize: '2.5rem', letterSpacing: '3px',
  background: 'linear-gradient(90deg,var(--accent1),var(--accent2),var(--accent3))',
  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'
};

export default function AdminDashboard({ events, refreshEvents }) {
  const [token, setToken] = useState(localStorage.getItem('festio_admin_token'));
  const [authForm, setAuthForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // STATIC LOGIN HANDLER
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('festio_admin_token', data.token);
        setToken(data.token);
      } else {
        alert(data.message);
      }
    } catch (err) { alert("Server error."); } 
    finally { setLoading(false); }
  };

  const handleLogout = () => {
    localStorage.removeItem('festio_admin_token');
    window.location.href = '/';
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    const newEvent = {
      title: e.target.title.value, date: e.target.date.value,
      location: e.target.location.value, price: Number(e.target.price.value)
    };
    try {
      const res = await fetch('http://localhost:5000/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newEvent)
      });
      if (res.ok) { refreshEvents(); setShowAddModal(false); }
      else if (res.status === 401) { alert("Session expired"); handleLogout(); }
    } catch (error) { alert('Error creating event'); }
  };

  const deleteEvent = async (id) => {
    const res = await fetch(`http://localhost:5000/api/events/${id}`, {
      method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) refreshEvents();
  };

  // LOGIN SCREEN
  if (!token) {
    return (
      <div style={{ position: 'relative', zIndex: 2, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '24px', padding: '3rem', width: '100%', maxWidth: '440px', position: 'relative' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg,var(--accent1),var(--accent2),var(--accent3))' }} />
          
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{...logoStyle, justifyContent: 'center', marginBottom: '0.5rem'}} onClick={() => window.location.href = '/'}>
              <Rocket size={28} style={{ color:'var(--accent1)' }} /> FESTIO
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '.85rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Restricted Admin Access</p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div>
              <label style={{ display:'block', fontSize:'.78rem', color:'var(--muted)', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem' }}>Admin Email</label>
              <input type="email" required className="form-input" placeholder="admin@festio.com" value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})} />
            </div>
            <div>
              <label style={{ display:'block', fontSize:'.78rem', color:'var(--muted)', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem' }}>Password</label>
              <input type="password" required className="form-input" placeholder="••••••••" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} />
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '1rem', borderRadius: '12px', border: 'none', marginTop: '1rem',
              background: 'linear-gradient(135deg,var(--accent1),var(--accent2))', color: '#fff', fontSize: '1rem', fontWeight: 700, cursor: 'pointer'
            }}>
              {loading ? 'Authenticating...' : 'Secure Login'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // DASHBOARD SCREEN
  return (
    <>
      <nav style={{ position:'fixed', top:0, left:0, right:0, zIndex:100, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1.2rem 3rem', backdropFilter:'blur(20px)', background:'rgba(5,5,15,0.7)', borderBottom:'1px solid var(--border)' }}>
        <div style={{...logoStyle}} onClick={() => window.location.href = '/'}>
          <Rocket size={26} style={{ color:'var(--accent1)' }} /> FESTIO
        </div>
        <div style={{ display:'flex', gap:'1.5rem', alignItems:'center' }}>
          <span style={{ fontSize:'.75rem', letterSpacing:'.1em', textTransform:'uppercase', color:'var(--accent3)', background: 'rgba(0,229,204,0.1)', padding: '0.4rem 1rem', borderRadius: '50px' }}>Admin Session</span>
          <button onClick={handleLogout} style={{ padding:'.5rem', borderRadius:'50%', border:'1px solid rgba(255,60,111,.3)', background:'rgba(255,60,111,.1)', color:'var(--accent1)', cursor:'pointer' }}><LogOut size={18} /></button>
        </div>
      </nav>

      <div style={{ position: 'relative', zIndex: 2, padding: '120px 3rem 4rem', maxWidth: '1300px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontFamily:'var(--font-display)', fontSize:'4rem', lineHeight:1 }}>Event Dashboard</h1>
          </div>
          <button onClick={() => setShowAddModal(true)} style={{ padding:'.8rem 2rem', borderRadius:'50px', border:'none', background:'linear-gradient(135deg,var(--accent1),var(--accent2))', color:'#fff', fontWeight:700, fontSize:'1rem', display: 'flex', gap: '0.5rem', cursor: 'pointer' }}>
            <Plus size={20} /> New Event
          </button>
        </div>

        <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))' }}>
          {events.map((ev, idx) => (
            <div key={ev.id} className="event-card" style={{ background: 'var(--surface)', borderRadius:18, overflow:'hidden', border: '1px solid var(--border)', position: 'relative' }}>
              <div style={{ position:'relative', height:160, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem', background: ['linear-gradient(135deg,#1a0a3d,#7b2fff)','linear-gradient(135deg,#3d001a,#ff3c6f)','linear-gradient(135deg,#003d38,#00e5cc)'][idx % 3] }}>
                {['🎪','🎭','⚡'][idx % 3]}
                <span style={{ position:'absolute', top:12, right:12, padding:'.3rem .9rem', borderRadius:'50px', fontSize:'.7rem', fontWeight:700, background:'rgba(0,0,0,0.5)', color:'#fff' }}>{ev.price === 0 ? 'Free' : `₹${ev.price}`}</span>
              </div>
              <div style={{ padding:'1.4rem' }}>
                <div style={{ fontSize:'.7rem', color:'var(--accent3)', letterSpacing:'.1em', marginBottom:'.5rem', fontWeight:'bold' }}>{ev.date}</div>
                <h3 style={{ fontSize:'1.2rem', fontWeight:700, marginBottom:'.5rem' }}>{ev.title}</h3>
                <div style={{ display:'flex', justifyContent:'space-between', borderTop:'1px solid var(--border)', paddingTop:'1rem', marginTop:'1rem' }}>
                  <span style={{ fontSize:'.85rem', color:'var(--muted)' }}>📍 {ev.location}</span>
                  <button onClick={() => deleteEvent(ev.id)} style={{ padding:'.5rem', borderRadius:'50%', background:'rgba(255,60,111,.1)', border: 'none', color:'var(--accent1)', cursor:'pointer' }}><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ADD EVENT MODAL */}
        {showAddModal && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(5,5,15,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:24, padding:'3rem', width: '100%', maxWidth: '600px' }}>
              <h2 style={{ fontFamily:'var(--font-display)', fontSize:'2.5rem', marginBottom: '2rem' }}>Publish New Event</h2>
              <form onSubmit={handleCreateEvent} style={{ display:'flex', flexDirection:'column', gap:'1.4rem' }}>
                <input name="title" className="form-input" placeholder="Event Title" required />
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                  <input name="date" type="date" className="form-input" style={{ colorScheme: 'dark' }} required />
                  <input name="price" type="number" className="form-input" placeholder="Price (0 for Free)" required />
                </div>
                <input name="location" className="form-input" placeholder="Location" required />
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setShowAddModal(false)} style={{ flex: 1, padding:'1rem', borderRadius:12, border:'1px solid var(--border)', background:'transparent', color:'var(--text)', cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ flex: 1, padding:'1rem', borderRadius:12, border:'none', background:'linear-gradient(135deg,var(--accent1),var(--accent2))', color:'#fff', fontWeight:700, cursor: 'pointer' }}>Publish</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}