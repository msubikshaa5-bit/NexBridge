import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

const LEVELS = [['Weak', '#dc2626', 30], ['Fair', '#d97706', 55], ['Good', '#65a30d', 80], ['Strong', '#16a34a', 100]];

export default function Auth() {
  const { login, toast } = useApp();
  const nav = useNavigate();
  const st = useLocation().state || {};
  const [role, setRole] = useState(st.role || 'student');
  const [reg, setReg] = useState(!!st.reg);
  const [f, setF] = useState({ name: '', email: '', pw: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  let s = 0; const v = f.pw;
  if (v.length >= 6) s++; if (v.length >= 10) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) s++;
  const [lbl, col, w] = !v ? ['', 'var(--bd)', 0] : s === 0 ? ['Too short', '#dc2626', 15] : LEVELS[s - 1];

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (reg && f.name.trim().length < 2) er.name = 'Enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) er.email = 'Enter a valid email';
    if (f.pw.length < 6) er.pw = 'Password must be at least 6 characters';
    setErr(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await login({ name: f.name.trim(), email: f.email.trim(), password: f.pw, role, isRegister: reg });
      toast(reg ? 'Account created!' : 'Logged in successfully');
      nav('/app/dashboard', { replace: true });
    } catch (error) {
      setErr({ form: error.message || 'Authentication failed. Please try again.' });
    } finally { setBusy(false); }
  };

  return (
    <div id="auth" className={reg ? 'a-reg' : ''}>
      <div className="a-side">
        <div className="a-logo">Nex<b>Bridge</b></div>
        <h1>Your bridge from campus to career.</h1>
        <p>Connect with alumni who have been where you want to go.</p>
        <div className="a-ben">
          <div><span>🤝</span>Find alumni mentors</div><div><span>✨</span>AI resume match and skill gaps</div>
          <div><span>🎤</span>Live mock interviews with feedback</div><div><span>📊</span>Track every application</div>
        </div>
        <div className="a-float" aria-hidden="true"><span style={{ fontSize: 22 }}>🎉</span><div><b>Priya scheduled your mock interview</b><div style={{ opacity: 0.6 }}>Tomorrow, 5:00 PM · NexBridge Room</div></div></div>
      </div>
      <div className="a-main">
        <form className="a-card" onSubmit={submit} noValidate>
          <a href="/" id="bk" onClick={(e) => { e.preventDefault(); nav('/'); }}>← Back to home</a>
          <h2>{reg ? 'Create your account' : 'Welcome back'}</h2>
          <p className="a-sub">{reg ? 'Create your free account in a minute.' : 'Login to continue your journey.'}</p>
          <label style={{ marginTop: 0 }}>I am a</label>
          <div className="a-roles">
            <button type="button" className={role === 'student' ? 'on' : ''} onClick={() => setRole('student')}><span>🎓</span><b>Student</b><small>Find mentors, jobs and mock interviews</small></button>
            <button type="button" className={role === 'alumni' ? 'on' : ''} onClick={() => setRole('alumni')}><span>💼</span><b>Alumni</b><small>Mentor, post jobs, give feedback</small></button>
          </div>
          {reg && <div id="nameBox"><label>Full name</label><div className="a-f"><span className="a-i">👤</span><input value={f.name} onChange={set('name')} placeholder="Your full name" autoComplete="name" /></div><div className="err">{err.name}</div></div>}
          <label>Email</label>
          <div className="a-f"><span className="a-i">✉️</span><input type="email" value={f.email} onChange={set('email')} placeholder="you@college.edu" autoComplete="email" /></div>
          <div className="err">{err.email}</div>
          <label>Password</label>
          <div className="a-f"><span className="a-i">🔒</span><input type={show ? 'text' : 'password'} value={f.pw} onChange={set('pw')} placeholder="Min 6 characters" autoComplete={reg ? 'new-password' : 'current-password'} /><button type="button" className="a-t" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div>
          <div className="a-str" style={{ '--w': w + '%', '--c': col }}><i /><span>{lbl}</span></div>
          <div className="err">{err.pw}</div>
          <div className="err">{err.form}</div>
          <button className="a-go" disabled={busy}>{busy ? 'Please wait...' : reg ? 'Register' : 'Login'}</button>
          <p className="a-sw">{reg ? 'Already registered?' : 'New here?'}{' '}<a href="#" onClick={(e) => { e.preventDefault(); setReg(!reg); setErr({}); }}>{reg ? 'Login' : 'Register'}</a></p>
        </form>
      </div>
    </div>
  );
}
