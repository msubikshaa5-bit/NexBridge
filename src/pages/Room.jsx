import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { QS } from '../data/demo.js';
import { useConfirm } from '../components/ui.jsx';
import { FeedbackModal } from './Mock.jsx';

// In-platform interview room. Chat is local state for now: see BACKEND_PLAN.md for Socket.io + WebRTC.
export default function Room() {
  const { id } = useParams();
  const { mocks, user, alumni, loadAlumni, updateMock, notify, openModal } = useApp();
  const nav = useNavigate();
  const confirm = useConfirm();
  const m = mocks.find((x) => String(x.id) === id);
  const [now, setNow] = useState(Date.now());
  const [txt, setTxt] = useState('');
  const box = useRef(null);
  useEffect(() => { if (user.role === 'student') loadAlumni(); }, [loadAlumni, user.role]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [m?.chat?.length]);
  if (!m || m.status === 'pending' || m.status === 'declined') return <Navigate to="/app/dashboard" replace />;

  const al = user.role === 'alumni';
  const a = al ? user : alumni?.find((x) => x.id === m.aid);
  const sec = Math.max(0, Math.floor((now - (m.start || now)) / 1000));
  const clock = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  const leave = () => nav(al ? '/app/mock-requests' : '/app/mock');
  const say = (x, r) => updateMock(m.id, (mm) => ({ chat: [...(mm.chat || []), { r: r || user.role, x }] }));
  const send = () => { if (txt.trim()) { say(txt.trim()); setTxt(''); } };
  const end = () => confirm('End interview', 'End the interview and give feedback now?', () => {
    updateMock(m.id, (mm) => ({ status: 'completed', chat: [...(mm.chat || []), { r: 'sys', x: 'Interview ended by the alumni.' }] }));
    notify(`Your ${m.topic} mock interview is complete. Feedback is on the way.`);
    openModal(<FeedbackModal m={m} onDone={leave} />);
  });
  const qs = [...(QS[m.topic] || []), ...QS.default];

  return (
    <>
      <div className="row sp wrap">
        <div><h1>Interview Room</h1><p className="mu">{m.topic} · {m.who} with {a?.name || 'Alumni mentor'}</p></div>
        <div className="row"><span className="tag pending">{clock}</span>{al && m.status === 'scheduled' && <button className="btn er sm" onClick={end}>End interview</button>}<button className="btn o sm" onClick={leave}>Leave</button></div>
      </div>
      <div className="rm">
        <div className="card">
          <h3>Live chat</h3>
          <div className="cb" ref={box}>
            {(m.chat || []).length ? m.chat.map((c, i) => c.r === 'sys'
              ? <div key={i} className="mu" style={{ textAlign: 'center' }}>{c.x}</div>
              : <div key={i} className={'msg' + (c.r === user.role ? ' me' : '')}><small>{c.r === 'alumni' ? 'Alumni' : 'Student'}</small>{c.x}</div>)
              : <div className="empty">Say hello to start the interview.</div>}
          </div>
          {m.status === 'scheduled' ? (
            <div className="row"><input value={txt} placeholder="Type your answer or message..." autoComplete="off" onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} /><button className="btn" onClick={send}>Send</button></div>
          ) : <p className="mu">This interview has ended.</p>}
        </div>
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          {al ? (
            <>
              <div className="card"><h3>Suggested questions</h3><div className="mu">Tap to ask in chat</div>
                {qs.map((q) => <button key={q} className="qb" disabled={m.status !== 'scheduled'} onClick={() => say(q)}>{q}</button>)}</div>
              <div className="card"><h3>Private notes</h3>
                <textarea rows="5" value={m.notes || ''} placeholder="Notes for your feedback (only you see this)" onChange={(e) => updateMock(m.id, { notes: e.target.value })} /></div>
            </>
          ) : <div className="card"><h3>Tips</h3><p className="mu" style={{ marginTop: 8, lineHeight: 1.6 }}>Think aloud while solving. Ask clarifying questions. Keep answers structured. The alumni will share feedback after the interview.</p></div>}
        </div>
      </div>
    </>
  );
}
