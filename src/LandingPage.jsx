// === FILE: LandingPage.jsx ===
import React, { useState, useEffect, useRef } from 'react';
import { Calendar, MapPin, Rocket, User, LogOut, X } from 'lucide-react';

/* ─────────────────────────────────────────────
   GLOBAL STYLES (Dark Theme & Animations)
───────────────────────────────────────────── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;900&family=Space+Mono:wght@400;700&family=Black+Han+Sans&display=swap');
  
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  :root {
    --bg: #05050f; 
    --surface: #0d0d1f; 
    --card: #111128;
    --border: rgba(255,255,255,0.07);
    --accent1: #ff3c6f; 
    --accent2: #7b2fff; 
    --accent3: #00e5cc; 
    --gold: #ffd166;
    --text: #f0eeff; 
    --muted: #8585a8;
    --font-display: 'Bebas Neue', sans-serif;
    --font-logo: 'Black Han Sans', sans-serif;
    --font-body: 'Outfit', sans-serif;
    --font-mono: 'Space Mono', monospace;
  }
  
  html { scroll-behavior: smooth; }
  
  body { 
    font-family: var(--font-body); 
    background: var(--bg); 
    color: var(--text); 
    overflow-x: hidden; 
    cursor: none; 
  }
  
  /* Noise Overlay */
  body::before { 
    content:''; position:fixed; inset:0; z-index:1; 
    background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E");
    opacity:.03; pointer-events:none; 
  }
  
  /* Scrollbar */
  ::-webkit-scrollbar { width:6px; } 
  ::-webkit-scrollbar-track { background:var(--bg); } 
  ::-webkit-scrollbar-thumb { background:var(--accent2); border-radius:3px; }
  
  /* Custom Cursor */
  #festio-cursor { position:fixed; top:0; left:0; z-index:9999; width:14px; height:14px; background:var(--accent1); border-radius:50%; pointer-events:none; transform:translate(-50%,-50%); transition:width .2s,height .2s,background .2s; mix-blend-mode:difference; }
  #festio-cursor-ring { position:fixed; top:0; left:0; z-index:9998; width:38px; height:38px; border:1.5px solid var(--accent2); border-radius:50%; pointer-events:none; transform:translate(-50%,-50%); transition:all .12s ease; }
  
  /* Animations */
  @keyframes gradshift { to { background-position:200% center; } }
  @keyframes float { 0%,100%{transform:translateY(0) scale(1);} 50%{transform:translateY(-30px) scale(1.06);} }
  @keyframes fadeUp { from{opacity:0;transform:translateY(28px);} to{opacity:1;transform:translateY(0);} }
  @keyframes marquee { from{transform:translateX(0);} to{transform:translateX(-50%);} }
  @keyframes spin { to { transform: rotate(360deg); } }
  
  /* Scroll Reveal Classes */
  .reveal { opacity:0; transform:translateY(36px); transition:opacity .7s ease,transform .7s ease; }
  .reveal.visible { opacity:1; transform:translateY(0); }
  
  input,select,textarea,button { font-family:var(--font-body); }
  button { cursor:none; }
  
  /* Marquee */
  .marquee-track { display:flex; width:max-content; animation:marquee 28s linear infinite; }
  .marquee-track span { font-family:var(--font-display); font-size:1.4rem; letter-spacing:.15em; text-transform:uppercase; white-space:nowrap; padding:0 2.5rem; color:var(--muted); }
  .marquee-track span.accent { color:var(--accent1); }
  
  /* Cards */
  .card-shine { position:absolute; inset:0; opacity:0; background:linear-gradient(135deg,rgba(123,47,255,.07) 0%,rgba(0,229,204,.04) 100%); transition:opacity .3s; pointer-events:none; border-radius:18px; }
  .event-card { background: var(--card); border: 1px solid var(--border); }
  .event-card:hover .card-shine { opacity:1; }
  .event-card:hover { transform:translateY(-6px); box-shadow:0 24px 60px rgba(0,0,0,.5); border-color:rgba(123,47,255,.4) !important; }
  .event-card:hover .card-img-bg { transform:scale(1.06); }
  
  /* Forms */
  .form-input { width:100%; padding:.85rem 1.2rem; border-radius:10px; background:var(--surface); border:1px solid var(--border); color:var(--text); font-size:.95rem; outline:none; transition:border-color .2s,box-shadow .2s; }
  .form-input:focus { border-color:var(--accent2); box-shadow:0 0 0 3px rgba(123,47,255,.15); }
  .form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%238585a8' d='M6 8L1 3h10z'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 1rem center; background-color:var(--surface); }
  .form-select option { background:var(--surface); }
`;

const logoStyle = {
  fontFamily: 'var(--font-logo)', fontSize: '2.5rem', letterSpacing: '3px',
  background: 'linear-gradient(90deg,var(--accent1),var(--accent2),var(--accent3))',
  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  backgroundSize: '200% auto', animation: 'gradshift 4s linear infinite',
  display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'
};

/* ─────────────────────────────────────────────
   COMPONENTS
───────────────────────────────────────────── */
function Spinner({ size = 20 }) {
  return <div style={{ width: size, height: size, border: '2px solid rgba(123,47,255,.3)', borderTopColor: 'var(--accent2)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />;
}

function CustomCursor() {
  const ringRef = useRef(null);
  const cursorRef = useRef(null);
  
  useEffect(() => {
    const onMove = (e) => {
      if (cursorRef.current) { cursorRef.current.style.left = e.clientX+'px'; cursorRef.current.style.top = e.clientY+'px'; }
      if (ringRef.current) { ringRef.current.style.left = e.clientX+'px'; ringRef.current.style.top = e.clientY+'px'; }
    };
    document.addEventListener('mousemove', onMove);
    return () => document.removeEventListener('mousemove', onMove);
  }, []);
  return <><div id="festio-cursor" ref={cursorRef} /><div id="festio-cursor-ring" ref={ringRef} /></>;
}

function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const onResize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    window.addEventListener('resize', onResize);
    
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random()*canvas.width, y: Math.random()*canvas.height,
      r: Math.random()*1.5+.3, vx: (Math.random()-.5)*.3, vy: (Math.random()-.5)*.3,
      a: Math.random()*.5+.1, color: ['#7b2fff','#ff3c6f','#00e5cc'][Math.floor(Math.random()*3)],
    }));
    
    let raf;
    const draw = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      particles.forEach(p => {
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0)p.x=canvas.width; if(p.x>canvas.width)p.x=0;
        if(p.y<0)p.y=canvas.height; if(p.y>canvas.height)p.y=0;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=p.color; ctx.globalAlpha=p.a; ctx.fill();
      });
      ctx.globalAlpha=1; raf=requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener('resize',onResize); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={canvasRef} style={{ position:'fixed',inset:0,pointerEvents:'none',zIndex:1 }} />;
}

function useReveal(containerRef) {
  useEffect(() => {
    if (!containerRef.current) return;
    const els = containerRef.current.querySelectorAll('.reveal');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => { if (e.isIntersecting) setTimeout(() => e.target.classList.add('visible'), i * 80); });
    }, { threshold: 0.1 });
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  });
}

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
export default function LandingPage() {
  const containerRef = useRef(null);
  const [events, setEvents] = useState([]);
  
  // --- AUTHENTICATION STATE ---
  const [studentToken, setStudentToken] = useState(localStorage.getItem('festio_student_token'));
  const [studentName, setStudentName] = useState(localStorage.getItem('festio_student_name'));
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authLoading, setAuthLoading] = useState(false);

  // --- REGISTRATION STATE ---
  const [regForm, setRegForm] = useState({ studentId:'', phone:'', branch:'', year:'', event:'' });
  const [regLoading, setRegLoading] = useState(false);
  const [regSuccess, setRegSuccess] = useState(false);

  // Inject CSS
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = GLOBAL_CSS;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Fetch actual events from backend
  useEffect(() => {
    fetch('http://localhost:5000/api/events')
      .then(res => res.json())
      .then(data => {
        const formatted = data.map(e => ({ ...e, id: e._id }));
        setEvents(formatted);
      })
      .catch(console.error);
  }, []);

  useReveal(containerRef);

  // --- AUTH HANDLERS ---
  const handleStudentAuth = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    const endpoint = isLoginMode ? '/api/auth/student/login' : '/api/auth/student/signup';
    
    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });
      const data = await res.json();
      
      if (res.ok) {
        localStorage.setItem('festio_student_token', data.token);
        localStorage.setItem('festio_student_name', data.name);
        setStudentToken(data.token);
        setStudentName(data.name);
        setShowAuthModal(false);
      } else {
        alert(data.message || data.error || "Authentication failed.");
      }
    } catch (err) {
      alert("Server error. Is Node.js running?");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleStudentLogout = () => {
    localStorage.removeItem('festio_student_token');
    localStorage.removeItem('festio_student_name');
    setStudentToken(null);
    setStudentName(null);
  };

  // --- REGISTRATION HANDLER ---
  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (!studentToken) { 
      alert("You must be logged in to register for events."); 
      setShowAuthModal(true);
      return; 
    }

    if (!regForm.event) { alert('Please select an event.'); return; }
    
    setRegLoading(true);
    try {
      const targetEvent = events.find(ev => ev.title === regForm.event);
      if (!targetEvent) throw new Error('Event not found.');

      const response = await fetch('http://localhost:5000/api/register-event', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${studentToken}` // Securing the route
        },
        body: JSON.stringify({
          eventId: targetEvent.id,
          eventTitle: targetEvent.title,
          studentName: studentName || regForm.name,
          studentId: regForm.studentId,
          email: "student@festio.com", // Replace with actual logged-in email if needed
          phone: regForm.phone,
          branch: regForm.branch,
          year: regForm.year
        })
      });

      const result = await response.json();

      if (response.ok) {
        setRegSuccess(true);
        setTimeout(() => setRegSuccess(false), 3500);
        setRegForm({ studentId:'', phone:'', branch:'', year:'', event:'' });
      } else {
        alert(result.message || "Registration failed. Please check the backend.");
      }
    } catch (err) {
      console.error(err);
      alert('Network error. Is the Node.js server running?');
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <>
      <CustomCursor />
      <ParticleCanvas />

      {/* NAVBAR */}
      <nav style={{ position:'fixed', top:0, left:0, right:0, zIndex:100, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1.2rem 3rem', backdropFilter:'blur(20px)', background:'rgba(5,5,15,0.7)', borderBottom:'1px solid var(--border)' }}>
        <div style={{...logoStyle}} onClick={() => window.scrollTo(0,0)}>
          <Rocket size={26} style={{ color:'var(--accent1)' }} />
          FESTIO
        </div>
        
        <div style={{ display:'flex', gap:'1.5rem', alignItems:'center' }}>
          {/* STUDENT AUTH TOGGLE */}
          {!studentToken ? (
            <button onClick={() => setShowAuthModal(true)} style={{ padding:'.6rem 1.5rem', borderRadius:'50px', border:'1px solid var(--border)', background:'transparent', color:'var(--text)', fontSize:'.9rem', fontWeight:600, cursor:'pointer' }}>
              Student Login
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '.9rem', color: 'var(--accent3)' }}>Hi, {studentName}</span>
              <button onClick={handleStudentLogout} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}><LogOut size={18} /></button>
            </div>
          )}

          <button onClick={() => window.open('/admin', '_self')} style={{ padding:'.6rem 1.5rem', borderRadius:'50px', border:'none', background:'linear-gradient(135deg,var(--accent1),var(--accent2))', color:'#fff', fontSize:'.9rem', fontWeight:600, cursor:'pointer' }}>
            Admin Portal
          </button>
        </div>
      </nav>

      {/* MAIN WRAPPER */}
      <div ref={containerRef} style={{ position: 'relative', zIndex: 2 }}>

        {/* HERO SECTION */}
        <section style={{ paddingTop: '80px', position:'relative', minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center', padding:'6rem 2rem 4rem', overflow:'hidden' }}>
          <div style={{ position:'absolute', inset:0, zIndex:-2, background:'radial-gradient(ellipse 80% 60% at 50% -10%,rgba(123,47,255,.35) 0%,transparent 70%),radial-gradient(ellipse 60% 50% at 90% 80%,rgba(255,60,111,.2) 0%,transparent 60%),radial-gradient(ellipse 50% 40% at 10% 90%,rgba(0,229,204,.15) 0%,transparent 60%),transparent' }} />
          <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(123,47,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(123,47,255,.06) 1px,transparent 1px)', backgroundSize:'60px 60px', maskImage:'radial-gradient(ellipse 80% 80% at 50% 50%,black 0%,transparent 80%)', zIndex:-1 }} />
          
          {[{w:400,h:400,bg:'var(--accent2)',top:-100,left:-100,delay:0},
            {w:300,h:300,bg:'var(--accent1)',bottom:0,right:-80,delay:-3},
            {w:200,h:200,bg:'var(--accent3)',top:'40%',left:'60%',delay:-5}].map((orb,i) => (
            <div key={i} style={{ position:'absolute', borderRadius:'50%', filter:'blur(80px)', opacity:.5, animation:`float 8s ease-in-out infinite`, animationDelay:`${orb.delay}s`, width:orb.w, height:orb.h, background:orb.bg, top:orb.top, left:orb.left, bottom:orb.bottom, right:orb.right, pointerEvents:'none', zIndex: -1 }} />
          ))}

          <p style={{ fontFamily:'var(--font-mono)', fontSize:'.8rem', letterSpacing:'.25em', textTransform:'uppercase', color:'var(--accent3)', marginBottom:'1.4rem', position:'relative', zIndex:2, animation:'fadeUp .8s .2s both ease' }}>
            <span style={{ display:'inline-block', width:28, height:1, background:'var(--accent3)', verticalAlign:'middle', margin:'0 .6rem' }} />
            Annual College Festival 2026
            <span style={{ display:'inline-block', width:28, height:1, background:'var(--accent3)', verticalAlign:'middle', margin:'0 .6rem' }} />
          </p>

          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(5rem,14vw,11rem)', lineHeight:.92, letterSpacing:'.02em', position:'relative', zIndex:2, animation:'fadeUp .8s .35s both ease' }}>
            MAKE<br />
            <span style={{ background:'linear-gradient(90deg,var(--accent1) 0%,var(--accent2) 50%,var(--accent3) 100%)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundSize:'200% auto', animation:'gradshift 3s linear infinite' }}>MEMORIES</span>
          </h1>

          <p style={{ fontSize:'1.15rem', color:'var(--muted)', maxWidth:520, lineHeight:1.7, margin:'1.8rem auto 2.8rem', position:'relative', zIndex:2, animation:'fadeUp .8s .5s both ease' }}>
            Experience the biggest college festival of the year — packed with tech talks, cultural nights, sports showdowns, and more.
          </p>

          <div style={{ display:'flex', gap:'1rem', flexWrap:'wrap', justifyContent:'center', position:'relative', zIndex:2, animation:'fadeUp .8s .65s both ease' }}>
            <button onClick={() => document.getElementById('events-section')?.scrollIntoView({behavior:'smooth'})} style={{ padding:'.9rem 2.4rem', borderRadius:'50px', border:'none', background:'linear-gradient(135deg,var(--accent1),var(--accent2))', color:'#fff', fontWeight:700, fontSize:'1rem', boxShadow:'0 0 30px rgba(123,47,255,.4)', transition:'transform .2s,box-shadow .2s', cursor: 'pointer' }}>
              Explore Events
            </button>
            <button onClick={() => document.getElementById('register-section')?.scrollIntoView({behavior:'smooth'})} style={{ padding:'.9rem 2.4rem', borderRadius:'50px', border:'1px solid var(--border)', background:'rgba(255,255,255,.04)', color:'var(--text)', fontWeight:600, fontSize:'1rem', cursor: 'pointer' }}>
              Register Free →
            </button>
          </div>
        </section>

        {/* MARQUEE */}
        <div style={{ overflow:'hidden', borderTop:'1px solid var(--border)', borderBottom:'1px solid var(--border)', padding:'1rem 0', background:'rgba(13,13,31,.8)' }}>
          <div className="marquee-track">
            {['Hackathon','Cultural Night','Sports Meet','Tech Talk','Battle of Bands','Photography','Debate','Dance Off',
              'Hackathon','Cultural Night','Sports Meet','Tech Talk','Battle of Bands','Photography','Debate','Dance Off'].map((t,i) => (
              <React.Fragment key={i}><span>{t}</span><span className="accent">✦</span></React.Fragment>
            ))}
          </div>
        </div>
          
        {/* LIVE EVENTS */}
        <section id="events-section" style={{ padding:'6rem 3rem' }}>
          <div className="section-header reveal" style={{ textAlign:'center', marginBottom:'3.5rem' }}>
            <p style={{ fontFamily:'var(--font-mono)', fontSize:'.75rem', letterSpacing:'.25em', textTransform:'uppercase', color:'var(--accent2)', marginBottom:'.7rem' }}>what's happening</p>
            <h2 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(2.8rem,6vw,5rem)', lineHeight:1, letterSpacing:'.03em' }}>Featured Events</h2>
            <p style={{ fontSize:'1rem', color:'var(--muted)', marginTop:'.8rem' }}>Something for everyone — pick your battleground</p>
          </div>

          <div className="reveal" style={{ display:'grid', gap:'1.5rem', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', maxWidth:1200, margin:'0 auto' }}>
            {events.length === 0 && <p style={{ color:'var(--muted)', textAlign:'center', width:'100%', gridColumn:'1/-1' }}>Loading live events from database...</p>}
            {events.map((ev, idx) => (
              <div key={ev.id} className="event-card" style={{ borderRadius:18, overflow:'hidden', transition:'transform .3s,box-shadow .3s,border-color .3s', position:'relative' }}>
                <div className="card-shine" />
                <div style={{ position:'relative', height:180, overflow:'hidden' }}>
                  <div className="card-img-bg" style={{ background: ['linear-gradient(135deg,#1a0a3d,#7b2fff)','linear-gradient(135deg,#3d001a,#ff3c6f)','linear-gradient(135deg,#003d38,#00e5cc)'][idx % 3], width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'4rem', transition:'transform .5s' }}>
                    {['🎪','🎭','⚡'][idx % 3]}
                  </div>
                  <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom,transparent 40%,rgba(17,17,40,.95))' }} />
                  <span style={{ position:'absolute', top:12, right:12, padding:'.3rem .9rem', borderRadius:'50px', fontSize:'.7rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'.1em', background:'rgba(123,47,255,.85)', color:'#fff' }}>{ev.price === 0 ? 'Free' : `₹${ev.price}`}</span>
                </div>
                <div style={{ padding:'1.4rem' }}>
                  <div style={{ fontFamily:'var(--font-mono)', fontSize:'.7rem', color:'var(--accent3)', letterSpacing:'.1em', marginBottom:'.5rem', fontWeight:'bold' }}>{ev.date}</div>
                  <h3 style={{ fontSize:'1.2rem', fontWeight:700, marginBottom:'.5rem', lineHeight:1.3 }}>{ev.title}</h3>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', borderTop:'1px solid var(--border)', paddingTop:'1rem', marginTop:'1rem' }}>
                    <div style={{ display:'flex', gap:'1rem' }}>
                      <span style={{ fontSize:'.85rem', color:'var(--muted)', fontWeight:'500' }}>📍 {ev.location}</span>
                    </div>
                    <button onClick={() => {
                        document.getElementById('register-section')?.scrollIntoView({behavior:'smooth'});
                        setRegForm({...regForm, event: ev.title});
                    }} style={{ padding:'.4rem 1.1rem', borderRadius:'50px', fontSize:'.82rem', fontWeight:600, background:'linear-gradient(135deg,var(--accent1),var(--accent2))', color:'#fff', border:'none', cursor:'pointer' }}>
                      Register
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* REGISTRATION FORM */}
        <section id="register-section" style={{ padding:'6rem 2rem' }}>
          <div className="section-header reveal" style={{ textAlign:'center', marginBottom:'3.5rem' }}>
            <p style={{ fontFamily:'var(--font-mono)', fontSize:'.75rem', letterSpacing:'.25em', textTransform:'uppercase', color:'var(--accent2)', marginBottom:'.7rem' }}>secure your spot</p>
            <h2 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(2.8rem,6vw,5rem)', lineHeight:1, letterSpacing:'.03em' }}>Register Now</h2>
            <p style={{ fontSize:'1rem', color:'var(--muted)', marginTop:'.8rem' }}>Direct integration with database</p>
          </div>
          <div className="reveal" style={{ maxWidth:650, margin:'0 auto', background:'var(--card)', border:'1px solid var(--border)', borderRadius:24, padding:'3rem', position:'relative', overflow:'hidden', boxShadow:'0 20px 40px rgba(0,0,0,0.4)' }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:'linear-gradient(90deg,var(--accent1),var(--accent2),var(--accent3))' }} />
            <form onSubmit={handleRegister} style={{ display:'flex', flexDirection:'column', gap:'1.4rem' }}>
              
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div>
                  <label style={{ display:'block', fontSize:'.8rem', color:'var(--muted)', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem', fontWeight:'600' }}>Full Name (Optional)</label>
                  <input className="form-input" placeholder="Aarav Sharma" value={regForm.name} onChange={e => setRegForm({...regForm, name:e.target.value})} />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'.8rem', color:'var(--muted)', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem', fontWeight:'600' }}>Student ID</label>
                  <input className="form-input" placeholder="STU-1029" value={regForm.studentId} onChange={e => setRegForm({...regForm, studentId:e.target.value})} required />
                </div>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div>
                  <label style={{ display:'block', fontSize:'.8rem', color:'var(--muted)', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem', fontWeight:'600' }}>Phone</label>
                  <input type="tel" className="form-input" placeholder="+91 9876543210" value={regForm.phone} onChange={e => setRegForm({...regForm, phone:e.target.value})} required />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'.8rem', color:'var(--muted)', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem', fontWeight:'600' }}>Branch</label>
                  <input className="form-input" placeholder="Computer Science" value={regForm.branch} onChange={e => setRegForm({...regForm, branch:e.target.value})} required />
                </div>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div>
                  <label style={{ display:'block', fontSize:'.8rem', color:'var(--muted)', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem', fontWeight:'600' }}>Year</label>
                  <select className="form-input form-select" value={regForm.year} onChange={e => setRegForm({...regForm, year:e.target.value})} required>
                    <option value="">Select Year</option>
                    <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option>
                  </select>
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'.8rem', color:'var(--muted)', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem', fontWeight:'600' }}>Event of Interest</label>
                  <select className="form-input form-select" value={regForm.event} onChange={e => setRegForm({...regForm, event:e.target.value})} required>
                    <option value="">Select Event</option>
                    {events.map(ev => <option key={ev.id} value={ev.title}>{ev.title}</option>)}
                  </select>
                </div>
              </div>

              <button type="submit" disabled={regLoading} style={{
                width:'100%', padding:'1rem', borderRadius:12, border:'none', marginTop:'1rem',
                background: regSuccess ? 'linear-gradient(135deg,#00c9a7,#00e5cc)' : 'linear-gradient(135deg,var(--accent1),var(--accent2))',
                color:'#fff', fontSize:'1rem', fontWeight:700, letterSpacing:'.05em',
                boxShadow: regSuccess ? '0 0 30px rgba(0,229,204,.4)' : '0 10px 20px rgba(123,47,255,.2)',
                transition:'background .4s', display:'flex', alignItems:'center', justifyContent:'center', gap:'.6rem',
                opacity: regLoading ? 0.7 : 1, cursor:'pointer'
              }}>
                {regLoading ? <><Spinner size={18}/> Processing...</> : regSuccess ? '✅ Registration Confirmed!' : '🎉 Register Now'}
              </button>
            </form>
          </div>
        </section>

        {/* FOOTER */}
        <footer style={{ padding:'4rem 3rem 2.5rem', borderTop:'1px solid var(--border)', background:'var(--surface)', position:'relative' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'3rem', marginBottom:'3rem', maxWidth:1200, margin:'0 auto 3rem' }}>
            <div>
              <div style={{ ...logoStyle, fontSize:'2.8rem', letterSpacing:'2px', marginBottom:'.8rem' }}>Festio</div>
              <p style={{ color:'var(--muted)', fontSize:'.9rem', maxWidth:240, lineHeight:1.6 }}>The biggest inter-college festival. Join thousands of students celebrating creativity, technology, and culture.</p>
            </div>
            {[
              { title:'Events', links:['Hackathon','Cultural Night','Sports Meet','Workshops'] },
              { title:'Info',   links:['Schedule','Venue Map','FAQs','Contact'] },
              { title:'Connect',links:['Instagram','Twitter/X','LinkedIn','WhatsApp Group'] },
            ].map(col => (
              <div key={col.title}>
                <h4 style={{ fontSize:'.75rem', textTransform:'uppercase', letterSpacing:'.2em', color:'var(--muted)', marginBottom:'1rem' }}>{col.title}</h4>
                <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:'.6rem' }}>
                  {col.links.map(link => (
                    <li key={link}><a href="#" style={{ color:'var(--muted)', textDecoration:'none', fontSize:'.9rem', transition:'color .2s' }}
                      onMouseEnter={e => e.target.style.color='var(--text)'}
                      onMouseLeave={e => e.target.style.color='var(--muted)'}
                    >{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1rem', maxWidth:1200, margin:'0 auto', paddingTop:'1.5rem', borderTop:'1px solid var(--border)' }}>
            <span style={{ fontSize:'.8rem', color:'var(--muted)' }}>© 2026 Festio. Made with ❤️ by the Events Committee.</span>
          </div>
        </footer>
      </div>

      {/* STUDENT AUTH MODAL */}
      {showAuthModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(5,5,15,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:24, padding:'3rem', width: '100%', maxWidth: '400px', position: 'relative' }}>
            <button onClick={() => setShowAuthModal(false)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}><X size={24} /></button>
            <h2 style={{ fontFamily:'var(--font-display)', fontSize:'2.5rem', marginBottom: '2rem', textAlign: 'center' }}>
              {isLoginMode ? 'Student Login' : 'Join Festio'}
            </h2>
            
            <form onSubmit={handleStudentAuth} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              {!isLoginMode && (
                <input type="text" className="form-input" placeholder="Full Name" value={authForm.name} onChange={e => setAuthForm({...authForm, name: e.target.value})} required />
              )}
              <input type="email" className="form-input" placeholder="College Email" value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})} required />
              <input type="password" className="form-input" placeholder="Password" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} required />
              
              <button type="submit" disabled={authLoading} style={{ padding:'1rem', borderRadius:12, border:'none', background:'linear-gradient(135deg,var(--accent3),var(--accent2))', color:'#fff', fontWeight:700, cursor: 'pointer', marginTop: '1rem', opacity: authLoading ? 0.7 : 1 }}>
                {authLoading ? <Spinner size={16}/> : (isLoginMode ? 'Login' : 'Create Account')}
              </button>
            </form>
            
            <p onClick={() => setIsLoginMode(!isLoginMode)} style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '.85rem', color: 'var(--muted)', cursor: 'pointer', textDecoration: 'underline' }}>
              {isLoginMode ? "New student? Sign up here" : "Already have an account? Login"}
            </p>
          </div>
        </div>
      )}
    </>
  );
}