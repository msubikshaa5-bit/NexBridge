import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useConfirm } from './ui.jsx';
import { ini } from '../utils.js';

export const NAV = {
  student: [['dashboard', 'Dashboard'], ['alumni', 'Find Alumni'], ['requests', 'My Requests'], ['resume', 'Resume & AI Match'], ['jobs', 'Jobs & Internships'], ['applications', 'My Applications'], ['mock', 'Mock Interviews'], ['notifications', 'Notifications'], ['profile', 'My Profile']],
  alumni: [['dashboard', 'Dashboard'], ['explore-students', 'Explore Students'], ['inbox', 'Mentorship Requests'], ['mock-requests', 'Interview Requests'], ['post', 'Post Opportunity'], ['my-posts', 'My Posts'], ['applicants', 'Applicants'], ['jobs', 'Browse Jobs'], ['notifications', 'Notifications'], ['profile', 'My Profile']],
};
const NI = { dashboard: '🏠', alumni: '🔎', 'explore-students': '🎓', requests: '🤝', resume: '✨', jobs: '💼', applications: '📄', mock: '🎤', notifications: '🔔', profile: '👤', inbox: '📥', 'mock-requests': '🎤', post: '➕', 'my-posts': '🗂️', applicants: '👥' };

export default function Layout() {
  const { user, logout, notes, toasts, modal, closeModal, toast } = useApp();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const nav = useNavigate();
  const confirm = useConfirm();
  const unread = notes.filter((n) => !n.r).length;
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);

  return (
    <div id="app">
      <aside id="sb" className={open ? 'on' : ''}>
        <div className="logo">Nex<b>Bridge</b></div>
        <div className="usr">
          {user.photo ? <img className="av" src={user.photo} alt="" /> : <div className="av">{ini(user.name)}</div>}
          <div><b>{user.name}</b><small>{user.role === 'student' ? '🎓 Student' : '💼 Alumni'}</small></div>
        </div>
        {NAV[user.role].map(([p, l]) => (
          <NavLink key={p} to={`/app/${p}`} className={({ isActive }) => 'nav' + (isActive ? ' on' : '')}>
            <span className="ni">{NI[p]}</span>{l}{p === 'notifications' && unread > 0 && <span className="badge">{unread}</span>}
          </NavLink>
        ))}
        <div style={{ marginTop: 'auto' }}>
          <button className="nav" onClick={() => confirm('Logout', 'Do you really want to logout?', () => { nav('/'); logout(); toast('Logged out'); })}><span className="ni">🚪</span>Logout</button>
        </div>
      </aside>
      <div>
        <div className="top"><button className="btn sm o" onClick={() => setOpen((o) => !o)}>Menu</button><b>NexBridge</b></div>
        <main><Outlet /></main>
      </div>
      <div className={'modal' + (modal ? ' on' : '')} onClick={(e) => e.target === e.currentTarget && closeModal()}>
        <div className="card">{modal}</div>
      </div>
      <div id="toast">{toasts.map((t) => <div key={t.id}>{t.m}</div>)}</div>
    </div>
  );
}
