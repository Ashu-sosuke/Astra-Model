import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animId;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * canvas.width; this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.3; this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.4 + 0.1; this.isRed = Math.random() > 0.7;
      }
      update() {
        this.x += this.speedX; this.y += this.speedY;
        this.opacity = Math.max(0.05, Math.min(0.5, this.opacity + (Math.random() - 0.5) * 0.01));
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
      }
      draw() {
        ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.isRed ? `rgba(255,59,48,${this.opacity})` : `rgba(148,163,184,${this.opacity * 0.5})`;
        ctx.fill();
      }
    }
    const particles = Array.from({ length: 60 }, () => new Particle());
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }} />;
}

function TerminalDemo() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const lines = el.querySelectorAll('.t-line');
    lines.forEach(l => { l.style.opacity = '0'; l.style.transform = 'translateX(-10px)'; l.style.transition = 'all 0.4s ease'; });
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          lines.forEach((l, i) => setTimeout(() => { l.style.opacity = '1'; l.style.transform = 'translateX(0)'; }, i * 200));
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="ai-terminal">
      <div className="ai-terminal-header">
        <div className="dot" style={{background:'#FF5F57'}}></div>
        <div className="dot" style={{background:'#FFBD2E'}}></div>
        <div className="dot" style={{background:'#28CA42'}}></div>
        <span style={{marginLeft:12,fontSize:'0.75rem',color:'#64748B',fontFamily:"'JetBrains Mono',monospace"}}>sos_intelligence.py — AI Pipeline</span>
      </div>
      <div className="ai-terminal-body" ref={ref}>
        <div className="t-line"><span className="cmd">▶</span> <span className="key">incident</span> received — ID: <span className="val">a7f3...</span></div>
        <div className="t-line"><span className="cmd">▶</span> <span className="key">whisper</span> transcription: <span className="val">"Please help someone is following me"</span></div>
        <div className="t-line"><span className="cmd">▶</span> <span className="key">librosa</span> stress_level: <span className="err">0.87</span> — classification: <span className="err">PANIC</span></div>
        <div className="t-line"><span className="cmd">▶</span> <span className="key">groq</span> threat_type: <span className="val">"Stalking/Pursuit"</span></div>
        <div className="t-line"><span className="cmd">▶</span> <span className="key">groq</span> summary: <span className="val">"Individual reports being followed, high vocal distress detected"</span></div>
        <div className="t-line"><span className="cmd">▶</span> <span className="key">fusion</span> severity_score: <span className="err">0.91</span> → <span className="err">CRITICAL</span></div>
        <div className="t-line"><span className="cmd">▶</span> <span className="key">twilio</span> dispatch: <span className="cmd">3 contacts notified</span> ✓</div>
        <div className="t-line"><span className="cmd">▶</span> <span className="key">status</span> → <span className="cmd">ANALYZED</span> | pipeline: <span className="val">1.8s</span></div>
      </div>
    </div>
  );
}

function Reveal({ children, className = '', style }) {
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={style}>{children}</div>;
}

const tickerItems = [
  { icon: '🎙️', text: 'Whisper Transcription' }, { icon: '🧠', text: 'Groq Llama 3.3 Intelligence' },
  { icon: '📊', text: 'Librosa Vocal Stress Detection' }, { icon: '📍', text: 'Real-Time GPS Tracking' },
  { icon: '🔔', text: 'Dual-Path SMS Alerts' }, { icon: '🗺️', text: 'Crime Hotspot Mapping' },
  { icon: '⚡', text: 'Sub-2s AI Classification' }, { icon: '🔐', text: 'Supabase Encrypted Storage' },
];

const techPills = ['🤖 Kotlin', '🎨 Jetpack Compose', '⚡ FastAPI', '🧠 Groq LPU', '🦙 Llama 3.3 70B', '🎙️ Faster-Whisper', '📊 Librosa', '🔥 PyTorch', '💾 Supabase', '🔐 Supabase RLS', '📍 Firebase RTDB', '📞 Twilio', '🗺️ Leaflet.js', '🐍 Python', '🌐 Ktor'];

function DownloadModal({ isOpen, onClose }) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <div className="modal-header">
          <span className="icon">🛡️</span>
          <h2>Get Protected Now</h2>
          <p>AstraSOS is a native Android application. Download the latest version to activate your AI guardian.</p>
        </div>
        <div className="download-options">
          <a href="https://github.com/Ashu-sosuke/Astra_SOS/releases/latest" className="download-btn" target="_blank" rel="noreferrer">
            <div className="btn-icon">🤖</div>
            <div className="btn-text">
              <span className="btn-title">Download for Android</span>
              <span className="btn-subtitle">Direct APK Download (Latest v3.0)</span>
            </div>
          </a>
          <a href="https://github.com/Ashu-sosuke/Astra_SOS" className="download-btn" target="_blank" rel="noreferrer">
            <div className="btn-icon">🐙</div>
            <div className="btn-text">
              <span className="btn-title">View on GitHub</span>
              <span className="btn-subtitle">Source Code & Documentation</span>
            </div>
          </a>
        </div>
        <div className="modal-footer">
          Are you an emergency responder? <a href="#services" onClick={onClose}>Access Portals</a>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      document.getElementById('landing-nav')?.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="landing">
      <DownloadModal isOpen={isDownloadModalOpen} onClose={() => setIsDownloadModalOpen(false)} />
      
      {/* NAV */}
      <nav className="nav" id="landing-nav">
        <div className="container nav-inner">
          <Link to="/" className="nav-logo"><span className="dot"></span> AstraSOS</Link>
          <ul className="nav-links">
            <li><a href="#how-it-works">How It Works</a></li>
            <li><a href="#features">Features</a></li>
            <li><a href="#ai-engine">AI Engine</a></li>
            <li><a href="#services">Services</a></li>
            <li><button onClick={() => setIsDownloadModalOpen(true)} className="nav-cta">Get Protected</button></li>
          </ul>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero" id="hero">
        <div className="hero-bg"></div>
        <div className="hero-grid-overlay"></div>
        <ParticleCanvas />
        <div className="container hero-content">
          <div className="hero-text">
            <div className="hero-badge"><span className="live-dot"></span> EMERGENCY AI ACTIVE</div>
            <h1>Your AI<br /><span className="highlight">Guardian Angel</span><br />Never Sleeps.</h1>
            <p className="hero-desc">AstraSOS analyzes your voice for stress patterns, classifies threats in real-time, and autonomously dispatches emergency alerts — all within seconds of an SOS trigger.</p>
            <div className="hero-actions">
              <button onClick={() => setIsDownloadModalOpen(true)} className="btn-primary">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z"/><circle cx="12" cy="10" r="3"/></svg>
                Activate Protection
              </button>
              <a href="#how-it-works" className="btn-secondary">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                See How It Works
              </a>
            </div>
            <div className="hero-stats">
              <div className="hero-stat"><h3>&lt;2s</h3><p>AI Response Time</p></div>
              <div className="hero-stat"><h3>4-Layer</h3><p>Fusion Engine</p></div>
              <div className="hero-stat"><h3>24/7</h3><p>Autonomous Guard</p></div>
            </div>
          </div>
          <div className="hero-visual">
            <img src="/assets/app-mockup.png" alt="AstraSOS Mobile App" width="480" height="480" />
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="ticker">
        <div className="ticker-track">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <div className="ticker-item" key={i}><span className="icon">{item.icon}</span> {item.text}</div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section className="section" id="how-it-works">
        <div className="container">
          <Reveal>
            <div className="section-label">Emergency Protocol</div>
            <div className="section-title">From SOS to Rescue<br />in <span>Under 10 Seconds</span></div>
            <p className="section-subtitle">A fully autonomous pipeline — no human lag, no missed calls, no dead zones.</p>
          </Reveal>
          <Reveal>
            <div className="pipeline-grid">
              {[
                { phase: '01', icon: '🚨', iconClass: 'red', title: 'SOS Trigger', desc: 'User activates the panic button. GPS locks within 5 seconds. Audio recording starts immediately.', tag: 'ANDROID · KOTLIN' },
                { phase: '02', icon: '📡', iconClass: 'blue', title: 'Dual-Path Alert', desc: 'Local SMS dispatched instantly via SIM. 15s audio uploaded to Supabase Storage.', tag: 'SMS + SUPABASE' },
                { phase: '03', icon: '🧠', iconClass: 'amber', title: 'AI Analysis', desc: 'Faster-Whisper transcribes, Librosa detects stress, Groq Llama 3.3 classifies threats.', tag: 'WHISPER · GROQ · LIBROSA' },
                { phase: '04', icon: '✅', iconClass: 'green', title: 'Autonomous Dispatch', desc: 'Fusion Engine computes severity. Twilio sends AI-enriched alert to contacts.', tag: 'TWILIO · FUSION' },
              ].map(s => (
                <div className="pipeline-step" key={s.phase}>
                  <div className="step-number">PHASE {s.phase}</div>
                  <div className={`step-icon ${s.iconClass}`}>{s.icon}</div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <span className="step-tag">{s.tag}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section" id="features" style={{background:'radial-gradient(ellipse at 50% 0%, rgba(59,130,246,0.04) 0%, transparent 60%)'}}>
        <div className="container">
          <Reveal style={{textAlign:'center'}}>
            <div className="section-label" style={{justifyContent:'center'}}>Core Capabilities</div>
            <div className="section-title">Built for the Moments<br />That <span>Matter Most</span></div>
            <p className="section-subtitle" style={{margin:'0 auto'}}>Every feature engineered with one mission: getting help to you faster than humanly possible.</p>
          </Reveal>
          <Reveal>
            <div className="features-grid">
              {[
                { icon: '🎙️', title: 'AI Voice Guard', desc: 'Records 15-second audio chunks during emergencies and uploads them for immediate AI analysis.' },
                { icon: '📊', title: 'Vocal Stress Detection', desc: 'Analyzes MFCCs, pitch variability, and energy jumps to classify state as CALM, STRESSED, or PANIC.' },
                { icon: '🧠', title: 'Groq Intelligence', desc: 'Llama 3.3 70B processes transcripts for instant summarization, intent detection in under 2 seconds.' },
                { icon: '📱', title: 'Dual-Path SMS', desc: 'Local SIM dispatch + Cloud Twilio backup sends AI-enriched alerts with severity scores.' },
                { icon: '🗺️', title: 'Live Location Streaming', desc: 'Real-time GPS streamed via Firebase. Trusted contacts see movement live on a dark-mode map.' },
                { icon: '🔍', title: 'Crime Hotspot Intel', desc: 'Automated scraper ingests real-time crime data, geocodes incidents, feeds the Fusion Engine.' },
              ].map(f => (
                <div className="feature-card" key={f.title}>
                  <span className="feature-icon">{f.icon}</span>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* AI ENGINE */}
      <section className="section" id="ai-engine">
        <div className="container">
          <Reveal>
            <div className="section-label">Intelligence Core</div>
            <div className="section-title">The Brain Behind<br />Every <span>Decision</span></div>
          </Reveal>
          <Reveal>
            <div className="ai-showcase">
              <div className="ai-visual"><TerminalDemo /></div>
              <div className="ai-info">
                <h3>Four-Vector Fusion Engine</h3>
                <p>Our scoring algorithm weighs four independent threat vectors to compute a dynamic severity score — eliminating false positives while ensuring no real emergency is missed.</p>
                <ul className="ai-specs">
                  <li>Vocal Stress Analysis via MFCC extraction (40% weight)</li>
                  <li>NLP Threat Classification via Groq Llama 3.3 (30% weight)</li>
                  <li>Dynamic Keyword Density — "Help", "Fire", "Police" (20% weight)</li>
                  <li>Location Crime Density from real-time news data (10% weight)</li>
                  <li>Exponential scaling for scores above 0.7 threshold</li>
                  <li>Emergency override for explicit danger keywords</li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SERVICE PORTALS */}
      <section className="section" id="services" style={{background:'radial-gradient(ellipse at 50% 100%, rgba(255,59,48,0.04) 0%, transparent 60%)'}}>
        <div className="container">
          <Reveal style={{textAlign:'center'}}>
            <div className="section-label" style={{justifyContent:'center'}}>Emergency Services</div>
            <div className="section-title">Service <span>Portals</span></div>
            <p className="section-subtitle" style={{margin:'0 auto'}}>Real-time AI-analyzed incident dashboards for emergency responders.</p>
          </Reveal>
          <Reveal>
            <div className="services-grid">
              {[
                { to: '/hospital/login', icon: '🏥', title: 'Hospital & Ambulance', desc: 'Medical emergencies, injury reports, ambulance dispatch. AI-filtered for health-related incidents.', color: '#3B82F6' },
                { to: '/police/login', icon: '🚔', title: 'Police Station', desc: 'Crime incidents, threat alerts, pursuit tracking. AI-filtered for law enforcement cases.', color: '#F59E0B' },
                { to: '/fire/login', icon: '🚒', title: 'Fire Fighters', desc: 'Fire hazards, explosions, rescue operations. AI-filtered for fire and disaster incidents.', color: '#EF4444' },
              ].map(s => (
                <Link to={s.to} className="service-portal-card" key={s.to} style={{'--portal-color': s.color}}>
                  <div className="portal-icon">{s.icon}</div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <span className="portal-cta">Access Dashboard →</span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* TECH */}
      <section className="section" style={{paddingTop:0}}>
        <div className="container">
          <Reveal style={{textAlign:'center'}}>
            <div className="section-label" style={{justifyContent:'center'}}>Technology</div>
            <div className="section-title">Powered by <span>Bleeding-Edge</span> Tech</div>
          </Reveal>
          <Reveal>
            <div className="tech-row">
              {techPills.map(t => <div className="tech-pill" key={t}>{t}</div>)}
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section" id="cta">
        <div className="container">
          <Reveal style={{textAlign:'center'}}>
            <div className="section-label" style={{justifyContent:'center'}}>Take Action Now</div>
            <h2>Every Second Counts.<br />Be <span style={{color:'var(--red)'}}>Protected.</span></h2>
            <p>AstraSOS is open-source and built for the moments that matter most.</p>
            <div style={{display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap'}}>
              <a href="https://github.com/Ashu-sosuke/Astra_SOS" className="btn-primary" target="_blank" rel="noreferrer">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                View on GitHub
              </a>
              <a href="#how-it-works" className="btn-secondary">Read Documentation</a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" className="nav-logo" style={{marginBottom:8}}><span className="dot"></span> AstraSOS</Link>
              <p>AI-Powered Personal Safety & Emergency Response. Beyond SOS — active, intelligent protection.</p>
            </div>
            <div className="footer-col"><h4>Platform</h4><ul><li><a href="#features">Features</a></li><li><a href="#ai-engine">AI Engine</a></li><li><a href="#services">Services</a></li></ul></div>
            <div className="footer-col"><h4>Services</h4><ul><li><Link to="/hospital/login">Hospital</Link></li><li><Link to="/police/login">Police</Link></li><li><Link to="/fire/login">Fire Fighters</Link></li></ul></div>
            <div className="footer-col"><h4>Resources</h4><ul><li><a href="https://github.com/Ashu-sosuke/Astra_SOS" target="_blank" rel="noreferrer">GitHub</a></li></ul></div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 AstraSOS. Built for emergencies. Designed for life.</span>
            <span>Privacy by Design · Encrypted in Transit · Supabase RLS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
