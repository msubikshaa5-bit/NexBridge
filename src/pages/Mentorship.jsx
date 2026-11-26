import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { Chip, Emp, PageHead } from '../components/ui.jsx';
import { ini } from '../utils.js';
import { RequestMockModal } from './Mock.jsx';

export function MyRequests() {
  const { reqs, openModal, alumni, loadAlumni, loadStudentMentorshipRequests, toast } = useApp();
  const nav = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    loadAlumni();
    loadStudentMentorshipRequests()
      .catch((requestError) => { if (active) { setError(requestError.message); toast(requestError.message); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [loadAlumni, loadStudentMentorshipRequests, toast]);
  const label = { pending: '⏳ requested', accepted: '✅ connected', rejected: '❌ rejected' };
  return (
    <>
      <PageHead icon="🤝" title="My Mentorship Requests" sub={`${reqs.length} sent`}><button className="btn" onClick={() => nav('/app/alumni')}>+ New request</button></PageHead>
      {loading ? <p className="mu">Loading mentorship requests...</p>
        : error ? <div className="card err">{error}</div>
          : reqs.length ? (
        <div className="lst">
          {reqs.map((r, i) => {
            const a = alumni?.find((x) => x.id === r.aid);
            return (
              <div key={i} className="card h row sp wrap">
                <div className="row">{a?.photo ? <img className="av" src={a.photo} alt="" /> : <div className="av">{ini(a?.name || 'Alumni')}</div>}<div><h3>{a?.name || 'Alumni profile unavailable'}</h3><div className="mu">{a?.jobrole || a?.headline || 'Alumni'}{a?.company ? ` · ${a.company}` : ''}</div></div></div>
                <div className="row wrap"><span className={'tag ' + r.status}>{label[r.status]}</span>{a && <button className="btn sm o" onClick={() => openModal(<RequestMockModal aid={a.id} />)}>🎤 Mock interview</button>}</div>
              </div>
            );
          })}
        </div>
      ) : <Emp icon="🤝" title="No requests yet" text="Find an alumni mentor and send your first request."><button className="btn" onClick={() => nav('/app/alumni')}>Find alumni</button></Emp>}
    </>
  );
}

export function Inbox() {
  const { inbox, loadAlumniMentorshipRequests, updateMentorshipRequest, toast, notify } = useApp();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState({});
  useEffect(() => {
    let active = true;
    loadAlumniMentorshipRequests()
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [loadAlumniMentorshipRequests]);
  const c = (status) => inbox.filter((r) => r.status === status).length;
  const decide = async (r, status) => {
    setUpdating((current) => ({ ...current, [r.id]: true }));
    try {
      await updateMentorshipRequest(r.id, status);
      notify(`You ${status} the mentorship request from ${r.studentId?.name || 'a student'}`);
      toast(status === 'accepted' ? 'Student connected' : 'Request rejected');
    } catch (requestError) {
      toast(requestError.message);
    } finally {
      setUpdating((current) => ({ ...current, [r.id]: false }));
    }
  };
  return (
    <>
      <PageHead icon="📥" title="Mentorship Requests" sub="Students waiting for your guidance"><Chip c="pending">⏳ {c('pending')} pending</Chip><Chip c="accepted">✅ {c('accepted')} connected</Chip></PageHead>
      {loading ? <p className="mu">Loading mentorship requests...</p>
        : error ? <div className="card err">{error}</div>
          : inbox.length ? (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))' }}>
          {inbox.map((r) => (
            <div key={r.id} className="card h">
              <div className="row sp"><div className="row">{r.studentId?.photo ? <img className="av" src={r.studentId.photo} alt="" /> : <div className="av">{ini(r.studentId?.name || 'Student')}</div>}<div><h3>{r.studentId?.name || 'Student profile unavailable'}</h3><div className="mu">{[r.studentId?.headline, r.studentId?.dept, r.studentId?.year].filter(Boolean).join(' · ') || 'Student'}</div></div></div><span className={'tag ' + (r.status === 'accepted' ? 'accepted' : r.status)}>{r.status === 'accepted' ? 'Connected' : r.status}</span></div>
              {r.studentId?.skills && <div style={{ margin: '10px 0' }}>{r.studentId.skills.split(',').map((skill) => skill.trim()).filter(Boolean).map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div>}
              {r.status === 'pending' && <div className="row"><button className="btn sm ok" disabled={updating[r.id]} onClick={() => decide(r, 'accepted')}>✓ Accept</button><button className="btn sm er" disabled={updating[r.id]} onClick={() => decide(r, 'rejected')}>✕ Reject</button></div>}
            </div>
          ))}
        </div>
      ) : <Emp icon="📥" title="No requests yet" text="When students request mentorship, they will show up here." />}
    </>
  );
}
