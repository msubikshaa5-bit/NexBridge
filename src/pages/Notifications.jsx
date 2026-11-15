import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useConfirm } from '../components/ui.jsx';
import { ago, nty } from '../utils.js';

const TABS = [['all', 'All'], ['unread', 'Unread'], ['app', 'Applications'], ['interview', 'Interviews'], ['mentor', 'Mentorship'], ['job', 'Jobs']];

export default function Notifications() {
  const { notes, setNotes, user, toast } = useApp();
  const [F, setF] = useState('all');
  const nav = useNavigate();
  const confirm = useConfirm();
  const un = notes.filter((n) => !n.r).length;
  const day0 = new Date().setHours(0, 0, 0, 0);
  const list = notes.filter((n) => F === 'all' || (F === 'unread' ? !n.r : nty(n.x)[3] === F));
  const st = user.role === 'student';
  const dest = { app: st ? 'applications' : 'applicants', interview: st ? 'mock' : 'mock-requests', mentor: st ? 'requests' : 'inbox', job: 'jobs' };

  const open = (n) => { setNotes((l) => l.map((x) => (x.id === n.id ? { ...x, r: true } : x))); const to = dest[nty(n.x)[3]]; if (to) nav('/app/' + to); };
  const Item = ({ n }) => {
    const [ic, lb, co] = nty(n.x);
    return (
      <div className={'card nt ' + (n.r ? '' : 'un')} onClick={() => open(n)}>
        <div className="nic" style={{ background: `color-mix(in srgb,${co} 16%,transparent)` }}>{ic}</div>
        <div style={{ flex: 1, minWidth: 0 }}><div className="row sp"><span style={{ fontWeight: 700, fontSize: 12, color: co }}>{lb}</span><span className="mu">{ago(n.t)}</span></div><div>{n.x}</div></div>
        {!n.r && <i className="udot" />}
        <button className="btn sm o" title="Delete" onClick={(e) => { e.stopPropagation(); setNotes((l) => l.filter((x) => x.id !== n.id)); }}>✕</button>
      </div>
    );
  };
  const Group = ({ t, a }) => a.length ? <><div className="mu" style={{ fontWeight: 700, margin: '18px 0 8px', textTransform: 'uppercase', letterSpacing: 1, fontSize: 12 }}>{t}</div><div style={{ display: 'grid', gap: 10 }}>{a.map((n) => <Item key={n.id} n={n} />)}</div></> : null;

  return (
    <>
      <div className="row sp wrap">
        <div><h1>Notifications</h1><p className="mu">{un ? un + ' unread' : 'You are all caught up'}</p></div>
        <div className="row">
          {un > 0 && <button className="btn sm o" onClick={() => setNotes((l) => l.map((n) => ({ ...n, r: true })))}>Mark all read</button>}
          {notes.length > 0 && <button className="btn sm er" onClick={() => confirm('Clear all', 'Delete all notifications?', () => { setNotes([]); toast('Notifications cleared'); })}>Clear all</button>}
        </div>
      </div>
      <div className="chips">{TABS.map(([k, l]) => <button key={k} className={'chip ' + (F === k ? 'on' : '')} onClick={() => setF(k)}>{l}{k === 'unread' && un ? ` (${un})` : ''}</button>)}</div>
      {list.length ? <><Group t="Today" a={list.filter((n) => n.t >= day0)} /><Group t="Earlier" a={list.filter((n) => n.t < day0)} /></>
        : <div className="card empty"><div style={{ fontSize: 40 }}>🔔</div><p style={{ marginTop: 8 }}>{F === 'unread' ? 'No unread notifications.' : F === 'all' ? 'No notifications yet. Updates about your applications, interviews and mentors will show up here.' : 'Nothing here for this filter.'}</p></div>}
    </>
  );
}
