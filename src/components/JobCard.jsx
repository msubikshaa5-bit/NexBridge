import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { Logo, useConfirm } from './ui.jsx';
import { ini } from '../utils.js';

export function JobDetails({ j }) {
  const { closeModal, apply, apps } = useApp();
  const nav = useNavigate();
  const applied = apps.some((a) => a.jid === j.id);
  return (
    <>
      <span className="tag">{j.t}</span>
      <h2 style={{ marginTop: 8 }}>{j.ti}</h2>
      <p className="mu">{j.c} · {j.l}</p>
      <p style={{ margin: '12px 0' }}><b>Eligibility:</b> {j.e}</p>
      {j.skills && j.skills.length > 0 && <div style={{ marginBottom: 12 }}>{j.skills.map((s) => <span key={s} className="tag">{s}</span>)}</div>}
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn o" onClick={closeModal}>Close</button>
        <button className="btn ac" disabled={applied} onClick={() => { if (apply(j)) { closeModal(); nav('/app/applications'); } }}>{applied ? 'Applied ✓' : 'Apply'}</button>
      </div>
    </>
  );
}

export default function JobCard({ j }) {
  const { openModal, setJobs, toast, alumni } = useApp();
  const confirm = useConfirm();
  const a = alumni?.find((x) => x.id === j.by);
  const sk = (j.skills || []).slice(0, 3);
  return (
    <div className="card h">
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <Logo name={j.c} />
        <div style={{ flex: 1, minWidth: 0 }}><h3>{j.ti}</h3><div className="mu">{j.c} · 📍 {j.l}</div></div>
        <span className={'tag ' + (j.t === 'job' ? '' : 'accepted')}>{j.t}</span>
      </div>
      <p className="mu" style={{ margin: '12px 0 8px', fontSize: 13 }}>🎯 {j.e}</p>
      <div>{sk.map((s) => <span key={s} className="tag">{s}</span>)}</div>
      <div className="row sp" style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--bd)' }}>
        <div className="row" style={{ gap: 8 }}>
          {a ? <><div className="av" style={{ width: 28, height: 28, fontSize: 11 }}>{ini(a.name)}</div><span className="mu">{a.name}</span></> : <span className="mu">{j.by === 'me' ? 'Posted by you' : 'NexBridge member'}</span>}
        </div>
        {j.by === 'me'
          ? <button className="btn sm er" onClick={() => confirm('Delete post', 'This cannot be undone.', () => { setJobs((js) => js.filter((x) => x.id !== j.id)); toast('Post deleted'); })}>Delete</button>
          : <button className="btn sm" onClick={() => openModal(<JobDetails j={j} />)}>View & apply</button>}
      </div>
    </div>
  );
}
