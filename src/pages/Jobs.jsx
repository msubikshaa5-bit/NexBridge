import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import JobCard from '../components/JobCard.jsx';
import { Emp, PageHead } from '../components/ui.jsx';

export default function Jobs() {
  const { jobs } = useApp();
  const [q, setQ] = useState('');
  const [t, setT] = useState('');
  const list = jobs.filter((j) => (!t || j.t === t) && (!q || (j.ti + j.c + j.l).toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <PageHead icon="💼" title="Jobs & Internships" sub={`${list.length} opportunities shared by alumni`} />
      <div className="fb"><span>🔍</span>
        <input placeholder="Search role, company, location" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={t} onChange={(e) => setT(e.target.value)}><option value="">All types</option><option value="job">Jobs</option><option value="internship">Internships</option></select>
      </div>
      <div className="grid">{list.map((j) => <JobCard key={j.id} j={j} />)}</div>
      {!list.length && <Emp icon="💼" title="No opportunities found" text="Try a different search or filter." />}
    </>
  );
}

export function PostJob() {
  const { user, setJobs, toast } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ t: 'job', ti: '', c: user.company || '', l: '', e: '', skills: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const publish = () => {
    if (!f.ti.trim() || !f.c.trim() || !f.l.trim()) return setErr('Title, company and location are required');
    // TODO(api): POST the opportunity and use the saved record returned by the server
    setJobs((j) => [{ id: Date.now(), t: f.t, ti: f.ti.trim(), c: f.c.trim(), l: f.l.trim(), e: f.e.trim() || 'Open to all', by: 'me', skills: f.skills.split(',').map((s) => s.trim()).filter(Boolean) }, ...j]);
    toast('Opportunity published');
    nav('/app/my-posts');
  };
  return (
    <>
      <PageHead icon="➕" title="Post an Opportunity" sub="Share jobs and internships with students" />
      <div className="card" style={{ maxWidth: 640 }}>
        <label style={{ marginTop: 0 }}>Type</label><select value={f.t} onChange={set('t')}><option value="job">Job</option><option value="internship">Internship</option></select>
        <label>Title</label><input value={f.ti} onChange={set('ti')} placeholder="e.g. Frontend Developer" />
        <label>Company</label><input value={f.c} onChange={set('c')} />
        <label>Location</label><input value={f.l} onChange={set('l')} placeholder="City or Remote" />
        <label>Required skills (comma separated)</label><input value={f.skills} onChange={set('skills')} placeholder="React, SQL, Git" />
        <label>Eligibility</label><textarea rows="3" value={f.e} onChange={set('e')} placeholder="Who can apply?" />
        <div className="err">{err}</div>
        <button className="btn" style={{ marginTop: 10 }} onClick={publish}>Publish</button>
      </div>
    </>
  );
}

export function MyPosts() {
  const { jobs } = useApp();
  const nav = useNavigate();
  const mine = jobs.filter((j) => j.by === 'me');
  return (
    <>
      <PageHead icon="🗂️" title="My Posts" sub={`${mine.length} posted`}><button className="btn" onClick={() => nav('/app/post')}>+ New post</button></PageHead>
      {mine.length ? <div className="grid">{mine.map((j) => <JobCard key={j.id} j={j} />)}</div>
        : <Emp icon="🗂️" title="Nothing posted yet" text="Share a job or internship with students."><button className="btn" onClick={() => nav('/app/post')}>Post opportunity</button></Emp>}
    </>
  );
}
