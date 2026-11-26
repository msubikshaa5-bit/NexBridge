import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { FBL, TOPICS } from '../data/demo.js';
import { Chip, Emp, PageHead, useConfirm } from '../components/ui.jsx';
import { fmt, ini, mtc, stars, today } from '../utils.js';

export function useJoin() {
  const { updateMock } = useApp();
  const nav = useNavigate();
  return (m) => { if (!m.start) updateMock(m.id, { start: Date.now() }); nav('/app/room/' + m.id); };
}

// Student: request (no date: the alumni picks the slot)
export function RequestMockModal({ aid = '' }) {
  const { closeModal, setMocks, user, notify, toast, alumni, alumniLoading, alumniError, loadAlumni } = useApp();
  const [a, setA] = useState(aid);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { loadAlumni(); }, [loadAlumni]);
  useEffect(() => {
    if (alumni?.length && !alumni.some((item) => item.id === a)) {
      setA(aid && alumni.some((item) => item.id === aid) ? aid : alumni[0].id);
    }
  }, [a, aid, alumni]);
  const selected = alumni?.find((item) => item.id === a);
  const send = () => {
    if (note.trim().length < 5) return setErr('Tell the alumni what you want to practice');
    if (!selected) return setErr('Select a registered alumni mentor');
    setMocks((m) => [{ id: Date.now(), aid: selected.id, who: user.name, topic, note: note.trim(), status: 'pending', chat: [] }, ...m]);
    notify(`Mock interview request sent to ${selected.name}`);
    closeModal();
    toast('Request sent to ' + selected.name);
  };
  return (
    <>
      <h2>Request mock interview</h2>
      <label>Alumni mentor</label>
      {alumni?.length
        ? <select value={a} onChange={(e) => setA(e.target.value)}>{alumni.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.jobrole || item.headline || 'Alumni'}{item.company ? `, ${item.company}` : ''}</option>)}</select>
        : <p className="mu">{alumniLoading ? 'Loading registered alumni...' : alumniError || 'No registered alumni available.'}</p>}
      <label>Interview topic</label>
      <select value={topic} onChange={(e) => setTopic(e.target.value)}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
      <label>What do you want to practice?</label>
      <textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Role you are preparing for, anything specific..." />
      <div className="err">{err}</div>
      <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}><button className="btn o" onClick={closeModal}>Cancel</button><button className="btn" disabled={!selected} onClick={send}>Send request</button></div>
    </>
  );
}

// Alumni: choose the date and time. The interview happens inside the platform.
function ScheduleModal({ m }) {
  const { closeModal, updateMock, notify, toast, user } = useApp();
  const [d, setD] = useState(m.date || '');
  const [t, setT] = useState(m.time || '');
  const [err, setErr] = useState('');
  const go = () => {
    if (!d || !t) return setErr('Select both date and time');
    if (new Date(`${d}T${t}`) < new Date()) return setErr('Choose a future time');
    updateMock(m.id, { status: 'scheduled', date: d, time: t });
    notify(`${user.name} scheduled your ${m.topic} mock interview on ${fmt(d, t)}`);
    closeModal();
    toast('Scheduled. Student notified');
  };
  return (
    <>
      <h2>Schedule for {m.who}</h2>
      <p className="mu">{m.topic}</p>
      <label>Date</label><input type="date" min={today()} value={d} onChange={(e) => setD(e.target.value)} />
      <label>Time</label><input type="time" value={t} onChange={(e) => setT(e.target.value)} />
      <p className="mu" style={{ marginTop: 12 }}>The interview takes place inside the NexBridge Interview Room. Both of you join from the platform at the scheduled time.</p>
      <div className="err">{err}</div>
      <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}><button className="btn o" onClick={closeModal}>Cancel</button><button className="btn ok" onClick={go}>Confirm schedule</button></div>
    </>
  );
}

// Alumni: feedback after the interview
export function FeedbackModal({ m, onDone }) {
  const { closeModal, updateMock, notify, toast, user } = useApp();
  const [sc, setSc] = useState(FBL.map(() => 3));
  const [str, setStr] = useState('');
  const [imp, setImp] = useState('');
  const [cm, setCm] = useState(m.notes || '');
  const [rec, setRec] = useState('Interview ready');
  const [err, setErr] = useState('');
  const submit = () => {
    if (str.trim().length < 5 || imp.trim().length < 5) return setErr('Please write strengths and areas to improve');
    // TODO(api): POST /api/mock-interviews/:id/feedback (proposed)
    updateMock(m.id, { fb: { sc: FBL.map((l, i) => [l, sc[i]]), str: str.trim(), imp: imp.trim(), cm: cm.trim(), rec } });
    notify(`${user.name} shared feedback on your ${m.topic} mock interview`);
    closeModal();
    toast('Feedback submitted');
    onDone?.();
  };
  return (
    <>
      <h2>Feedback for {m.who}</h2>
      {FBL.map((l, i) => (
        <div key={l} className="row sp" style={{ marginTop: 10 }}>
          <span>{l}</span>
          <select style={{ width: 'auto' }} value={sc[i]} onChange={(e) => setSc(sc.map((v, k) => (k === i ? +e.target.value : v)))}>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} - {['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][n]}</option>)}
          </select>
        </div>
      ))}
      <label>Strengths</label><textarea rows="2" value={str} onChange={(e) => setStr(e.target.value)} />
      <label>Areas to improve</label><textarea rows="2" value={imp} onChange={(e) => setImp(e.target.value)} />
      <label>Overall comments (optional)</label><textarea rows="2" value={cm} onChange={(e) => setCm(e.target.value)} />
      <label>Recommendation</label>
      <select value={rec} onChange={(e) => setRec(e.target.value)}><option>Interview ready</option><option>Almost there</option><option>Needs more practice</option></select>
      <div className="err">{err}</div>
      <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}><button className="btn o" onClick={closeModal}>Later</button><button className="btn" onClick={submit}>Submit feedback</button></div>
    </>
  );
}

const COL = { pending: '#d97706', scheduled: 'var(--pr)', completed: 'var(--ok)', declined: 'var(--er)' };

function MockCard({ m, al }) {
  const { openModal, updateMock, setMocks, notify, toast, user, alumni } = useApp();
  const confirm = useConfirm();
  const join = useJoin();
  const a = user.role === 'alumni' ? user : alumni?.find((item) => item.id === m.aid);
  const alumniName = a?.name || 'Alumni mentor';
  const alumniRole = a?.jobrole || a?.headline || 'Alumni';
  const nm = al ? m.who : alumniName;
  const fb = m.fb;
  const dt = m.date ? new Date(`${m.date}T${m.time || '00:00'}`) : null;
  const decline = () => confirm('Decline request', 'Decline this mock interview request?', () => {
    updateMock(m.id, { status: 'declined' });
    notify(`${user.name} could not take your ${m.topic} mock interview request`);
    toast('Request declined');
  });
  const cancel = () => confirm('Cancel request', 'Cancel this mock interview?', () => { setMocks((l) => l.filter((x) => x.id !== m.id)); toast('Request cancelled'); });
  return (
    <div className="card h mc" style={{ '--k': COL[m.status] }}>
      <div className="row sp wrap">
        <div className="row">
          {dt && m.status !== 'declined' ? <div className="db"><b>{dt.getDate()}</b><span>{dt.toLocaleString('en-IN', { month: 'short' })}</span></div> : <div className="av">{ini(nm)}</div>}
          <div><h3>{nm}</h3><div className="mu">{al ? 'Requested: ' + alumniName : `${alumniRole}${a?.company ? ` · ${a.company}` : ''}`}</div></div>
        </div>
        <span className={'tag ' + mtc(m.status)}>{m.status === 'completed' && !fb ? 'awaiting feedback' : m.status}</span>
      </div>
      <div style={{ marginTop: 12 }}><span className="tag">{m.topic}</span></div>
      {m.note && <div className="qt">{m.note}</div>}
      {m.status === 'pending' && !al && <p className="mu">⏳ Waiting for the alumni to accept and set a date.</p>}
      {m.date && m.status !== 'declined' && <div className="sch">📅 <b>{fmt(m.date, m.time)}</b> · NexBridge Interview Room</div>}
      {fb && (
        <div className="card" style={{ marginTop: 12, padding: 14 }}>
          <div className="row sp"><b>⭐ Alumni feedback</b><span className="tag accepted">{fb.rec}</span></div>
          {fb.sc.map(([l, v]) => <div key={l} className="row sp mu" style={{ marginTop: 6 }}><span>{l}</span><span style={{ color: 'var(--ac)', letterSpacing: 2 }}>{stars(v)}</span></div>)}
          <p style={{ marginTop: 10 }}><b>Strengths:</b> {fb.str}</p>
          <p><b>Improve:</b> {fb.imp}</p>
          {fb.cm && <p className="mu">{fb.cm}</p>}
        </div>
      )}
      <div className="row wrap" style={{ marginTop: 14 }}>
        {al && m.status === 'pending' && <><button className="btn sm ok" onClick={() => openModal(<ScheduleModal m={m} />)}>Accept & set date</button><button className="btn sm er" onClick={decline}>Decline</button></>}
        {al && m.status === 'scheduled' && <><button className="btn sm ac" onClick={() => join(m)}>Join interview room</button><button className="btn sm o" onClick={() => openModal(<ScheduleModal m={m} />)}>Reschedule</button></>}
        {al && m.status === 'completed' && !fb && <button className="btn sm" onClick={() => openModal(<FeedbackModal m={m} />)}>Give feedback</button>}
        {!al && m.status === 'pending' && <button className="btn sm o" onClick={cancel}>Cancel request</button>}
        {!al && m.status === 'scheduled' && <><button className="btn sm ac" onClick={() => join(m)}>Join interview room</button><button className="btn sm o" onClick={cancel}>Cancel</button></>}
      </div>
    </div>
  );
}

const Counts = ({ mocks }) => {
  const c = (s) => mocks.filter((m) => m.status === s).length;
  return <div className="row wrap" style={{ marginBottom: 14 }}><Chip c="pending">⏳ {c('pending')} pending</Chip><Chip c="accepted">📅 {c('scheduled')} scheduled</Chip><Chip c="accepted">✅ {c('completed')} completed</Chip></div>;
};

export function StudentMock() {
  const { mocks, openModal } = useApp();
  return (
    <>
      <PageHead icon="🎤" title="Mock Interviews" sub="Practise with alumni and get real feedback"><button className="btn ac" onClick={() => openModal(<RequestMockModal />)}>+ Request interview</button></PageHead>
      <Counts mocks={mocks} />
      {mocks.length ? <div className="lst">{mocks.map((m) => <MockCard key={m.id} m={m} al={false} />)}</div>
        : <Emp icon="🎤" title="No mock interviews yet" text="Request one from an alumni mentor. They pick a time and meet you in the NexBridge room."><button className="btn ac" onClick={() => openModal(<RequestMockModal />)}>Request an interview</button></Emp>}
    </>
  );
}

export function MockRequests() {
  const { mocks } = useApp();
  return (
    <>
      <PageHead icon="🎤" title="Interview Requests" sub="Accept, set a date and time, then interview inside NexBridge. (Demo: shows requests to all alumni.)" />
      <Counts mocks={mocks} />
      {mocks.length ? <div className="lst">{mocks.map((m) => <MockCard key={m.id} m={m} al />)}</div> : <Emp icon="🎤" title="No requests yet" text="Mock interview requests from students will appear here." />}
    </>
  );
}
