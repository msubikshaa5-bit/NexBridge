import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { ALUMNI } from '../data/demo.js';
import { Chip, Emp, PageHead } from '../components/ui.jsx';
import { ini } from '../utils.js';
import { RequestMockModal } from './Mock.jsx';

export function MyRequests() {
  const { reqs, openModal } = useApp();
  const nav = useNavigate();
  const label = { pending: '⏳ pending', accepted: '✅ accepted', rejected: '❌ rejected' };
  return (
    <>
      <PageHead icon="🤝" title="My Mentorship Requests" sub={`${reqs.length} sent`}><button className="btn" onClick={() => nav('/app/alumni')}>+ New request</button></PageHead>
      {reqs.length ? (
        <div className="lst">
          {reqs.map((r, i) => {
            const a = ALUMNI.find((x) => x.id === r.aid);
            return (
              <div key={i} className="card h row sp wrap">
                <div className="row"><div className="av">{ini(a.n)}</div><div><h3>{a.n}</h3><div className="mu">{a.r} · {a.c}</div></div></div>
                <div className="row wrap"><span className={'tag ' + r.status}>{label[r.status]}</span><button className="btn sm o" onClick={() => openModal(<RequestMockModal aid={a.id} />)}>🎤 Mock interview</button></div>
              </div>
            );
          })}
        </div>
      ) : <Emp icon="🤝" title="No requests yet" text="Find an alumni mentor and send your first request."><button className="btn" onClick={() => nav('/app/alumni')}>Find alumni</button></Emp>}
    </>
  );
}

export function Inbox() {
  const { inbox, setInbox, toast, notify } = useApp();
  const c = (s) => inbox.filter((r) => r.st === s).length;
  const decide = (r, st) => {
    // TODO(api): PATCH the request status when the backend supports accept/reject
    setInbox((l) => l.map((x) => (x.id === r.id ? { ...x, st } : x)));
    notify(`You ${st} the mentorship request from ${r.n}`);
    toast('Request ' + st);
  };
  return (
    <>
      <PageHead icon="📥" title="Mentorship Requests" sub="Students waiting for your guidance"><Chip c="pending">⏳ {c('pending')} pending</Chip><Chip c="accepted">✅ {c('accepted')} accepted</Chip></PageHead>
      {inbox.length ? (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))' }}>
          {inbox.map((r) => (
            <div key={r.id} className="card h">
              <div className="row sp"><div className="row"><div className="av">{ini(r.n)}</div><div><h3>{r.n}</h3><div className="mu">{r.d}</div></div></div><span className={'tag ' + r.st}>{r.st}</span></div>
              <div className="qt">“{r.m}”</div>
              {r.st === 'pending' && <div className="row"><button className="btn sm ok" onClick={() => decide(r, 'accepted')}>✓ Accept</button><button className="btn sm er" onClick={() => decide(r, 'rejected')}>✕ Reject</button></div>}
            </div>
          ))}
        </div>
      ) : <Emp icon="📥" title="No requests yet" text="When students request mentorship, they will show up here." />}
    </>
  );
}
