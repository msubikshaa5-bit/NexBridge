import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { ALUMNI } from '../data/demo.js';
import { Emp, PageHead } from '../components/ui.jsx';
import { grad, ini } from '../utils.js';
import { RequestMockModal } from './Mock.jsx';

const uniq = (k) => [...new Set(ALUMNI.map((a) => a[k]))].sort();

function ProfileModal({ a }) {
  const { closeModal } = useApp();
  return (
    <>
      <div className="row"><div className="av">{ini(a.n)}</div><div><h2 style={{ margin: 0 }}>{a.n}</h2><div className="mu">{a.r} at {a.c}</div></div></div>
      <p style={{ margin: '14px 0' }}>Batch of {a.y}</p>
      <div>{a.s.map((s) => <span key={s} className="tag">{s}</span>)}</div>
      <div className="row" style={{ marginTop: 18, justifyContent: 'flex-end' }}><button className="btn o" onClick={closeModal}>Close</button></div>
    </>
  );
}

function MentorModal({ a }) {
  const { closeModal, setReqs, notify, toast } = useApp();
  const [m, setM] = useState('');
  const [e, setE] = useState('');
  const send = () => {
    if (m.trim().length < 10) return setE('Please write at least 10 characters');
    // TODO(api): POST the mentorship request, then update state from the response
    setReqs((r) => [...r, { aid: a.id, status: 'pending', msg: m.trim() }]);
    notify(`Mentorship request sent to ${a.n}`);
    closeModal();
    toast('Mentorship request sent');
  };
  return (
    <>
      <h2>Request {a.n}</h2>
      <label>Message</label>
      <textarea rows="4" value={m} onChange={(x) => setM(x.target.value)} placeholder="Tell them what you need guidance on" />
      <div className="err">{e}</div>
      <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}><button className="btn o" onClick={closeModal}>Cancel</button><button className="btn" onClick={send}>Send request</button></div>
    </>
  );
}

export default function Alumni() {
  const { reqs, openModal } = useApp();
  const [f, setF] = useState({ q: '', c: '', r: '', y: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const list = ALUMNI.filter((a) => (!f.q || a.n.toLowerCase().includes(f.q.toLowerCase())) && (!f.c || a.c === f.c) && (!f.r || a.r === f.r) && (!f.y || String(a.y) === f.y));
  const Sel = ({ k, label }) => <select value={f[k]} onChange={set(k)}><option value="">{label}</option>{uniq(k).map((v) => <option key={v}>{v}</option>)}</select>;
  return (
    <>
      <PageHead icon="🔎" title="Alumni Directory" sub={`${list.length} mentors ready to guide you`} />
      <div className="fl">
        <input placeholder="🔍 Search by name" value={f.q} onChange={set('q')} />
        <Sel k="c" label="All companies" /><Sel k="r" label="All roles" /><Sel k="y" label="All years" />
      </div>
      <div className="grid">
        {list.map((a) => {
          const rq = reqs.find((r) => r.aid === a.id);
          return (
            <div key={a.id} className="card h ac2">
              <div className="cv" style={{ background: grad(a.n) }} />
              <div className="av big2">{ini(a.n)}</div>
              <h3>{a.n}</h3>
              <div className="mu">{a.r} at <b>{a.c}</b></div>
              <div className="mu" style={{ margin: '4px 0 10px' }}>🎓 Batch of {a.y}</div>
              <div>{a.s.map((s) => <span key={s} className="tag">{s}</span>)}</div>
              <div className="row wrap" style={{ marginTop: 14 }}>
                <button className="btn sm o" onClick={() => openModal(<ProfileModal a={a} />)}>View</button>
                <button className="btn sm o" onClick={() => openModal(<RequestMockModal aid={a.id} />)}>🎤 Mock</button>
                {rq ? <span className={'tag ' + rq.status}>{rq.status}</span> : <button className="btn sm" onClick={() => openModal(<MentorModal a={a} />)}>Request mentorship</button>}
              </div>
            </div>
          );
        })}
      </div>
      {!list.length && <Emp icon="🔍" title="No alumni found" text="Try changing or clearing your filters." />}
    </>
  );
}
