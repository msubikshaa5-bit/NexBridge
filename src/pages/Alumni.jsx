import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { Emp, PageHead } from '../components/ui.jsx';
import { grad, ini } from '../utils.js';
import { RequestMockModal } from './Mock.jsx';

const skillsOf = (alumni) => (alumni.skills || '').split(',').map((skill) => skill.trim()).filter(Boolean);

function ProfileModal({ a }) {
  const { closeModal } = useApp();
  const skills = skillsOf(a);
  return (
    <>
      <div className="row">{a.photo ? <img className="av" src={a.photo} alt="" /> : <div className="av">{ini(a.name)}</div>}<div><h2 style={{ margin: 0 }}>{a.name}</h2><div className="mu">{a.jobrole || a.headline || 'Alumni'}{a.company ? ` at ${a.company}` : ''}</div></div></div>
      {a.year && <p style={{ margin: '14px 0' }}>Batch of {a.year}</p>}
      {a.bio && <p>{a.bio}</p>}
      <div>{skills.map((skill) => <span key={skill} className="tag">{skill}</span>)}</div>
      <div className="row" style={{ marginTop: 18, justifyContent: 'flex-end' }}><button className="btn o" onClick={closeModal}>Close</button></div>
    </>
  );
}

export default function Alumni() {
  const { reqs, openModal, alumni, alumniLoading, alumniError, loadAlumni, loadStudentMentorshipRequests, createMentorshipRequest, toast } = useApp();
  const [f, setF] = useState({ q: '', c: '', r: '', y: '' });
  const [requesting, setRequesting] = useState({});
  const [requestsLoading, setRequestsLoading] = useState(true);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  useEffect(() => {
    loadAlumni();
    let active = true;
    loadStudentMentorshipRequests()
      .catch((error) => toast(error.message))
      .finally(() => { if (active) setRequestsLoading(false); });
    return () => { active = false; };
  }, [loadAlumni, loadStudentMentorshipRequests, toast]);
  const requestMentorship = async (alumniId) => {
    setRequesting((current) => ({ ...current, [alumniId]: true }));
    try {
      await createMentorshipRequest(alumniId);
      toast('Mentorship request sent');
    } catch (error) {
      toast(error.message);
    } finally {
      setRequesting((current) => ({ ...current, [alumniId]: false }));
    }
  };
  const list = (alumni || []).filter((a) => (!f.q || a.name.toLowerCase().includes(f.q.toLowerCase()))
    && (!f.c || a.company === f.c)
    && (!f.r || (a.jobrole || a.headline) === f.r)
    && (!f.y || String(a.year) === f.y));
  const values = {
    c: [...new Set((alumni || []).map((a) => a.company).filter(Boolean))].sort(),
    r: [...new Set((alumni || []).map((a) => a.jobrole || a.headline).filter(Boolean))].sort(),
    y: [...new Set((alumni || []).map((a) => a.year).filter(Boolean))].sort()
  };
  const Sel = ({ k, label }) => <select value={f[k]} onChange={set(k)}><option value="">{label}</option>{values[k].map((v) => <option key={v}>{v}</option>)}</select>;
  return (
    <>
      <PageHead icon="🔎" title="Find Alumni" sub={`${list.length} registered alumni available`} />
      <div className="fl">
        <input placeholder="🔍 Search by name" value={f.q} onChange={set('q')} />
        <Sel k="c" label="All companies" /><Sel k="r" label="All roles" /><Sel k="y" label="All years" />
      </div>
      {alumniLoading ? <p className="mu">Loading registered alumni...</p>
        : alumniError ? <div className="card err">{alumniError}</div>
          : <div className="grid">
            {list.map((a) => {
              const skills = skillsOf(a);
              const role = a.jobrole || a.headline || 'Alumni';
              const rq = reqs.find((r) => r.aid === a.id);
              return (
                <div key={a.id} className="card h ac2">
                  <div className="cv" style={{ background: grad(a.name) }} />
                  {a.photo ? <img className="av big2" src={a.photo} alt="" /> : <div className="av big2">{ini(a.name)}</div>}
                  <h3>{a.name}</h3>
                  <div className="mu">{role}{a.company && <> at <b>{a.company}</b></>}</div>
                  {a.year && <div className="mu" style={{ margin: '4px 0 10px' }}>🎓 Batch of {a.year}</div>}
                  <div>{skills.map((skill) => <span key={skill} className="tag">{skill}</span>)}</div>
                  <div className="row wrap" style={{ marginTop: 14 }}>
                    <button className="btn sm o" onClick={() => openModal(<ProfileModal a={a} />)}>View</button>
                    <button className="btn sm o" onClick={() => openModal(<RequestMockModal aid={a.id} />)}>🎤 Mock</button>
                    {rq?.status === 'accepted'
                      ? <span className="tag accepted">Connected</span>
                      : rq?.status === 'pending'
                        ? <span className="tag pending">Requested</span>
                        : <button className="btn sm" disabled={requesting[a.id] || requestsLoading} onClick={() => requestMentorship(a.id)}>{requesting[a.id] ? 'Sending...' : requestsLoading ? 'Loading...' : 'Request Mentorship'}</button>}
                  </div>
                </div>
              );
            })}
            {!list.length && <Emp icon="🔍" title="No alumni found" text="Try changing or clearing your filters." />}
          </div>}
    </>
  );
}
