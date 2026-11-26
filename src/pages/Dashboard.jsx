import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { STAGES } from '../data/demo.js';
import JobCard from '../components/JobCard.jsx';
import { RequestMockModal, useJoin } from './Mock.jsx';
import { ago, fmt, ini, nty, stc, strength } from '../utils.js';

const SH = ({ t, to }) => {
  const nav = useNavigate();
  return <div className="row sp" style={{ margin: '0 0 12px' }}><h2 style={{ margin: 0 }}>{t}</h2>{to && <button className="btn sm o" onClick={() => nav(to)}>View all →</button>}</div>;
};

export default function Dashboard() {
  const { user, jobs, reqs, inbox, apps, mocks, notes, openModal, loadStudents, loadAlumni, loadStudentMentorshipRequests, loadAlumniMentorshipRequests, alumni, toast } = useApp();
  const nav = useNavigate();
  const join = useJoin();
  const al = user.role === 'alumni';
  useEffect(() => {
    if (al) {
      loadStudents();
      loadAlumniMentorshipRequests().catch((error) => toast(error.message));
    } else {
      loadAlumni();
      loadStudentMentorshipRequests().catch((error) => toast(error.message));
    }
  }, [al, loadStudents, loadAlumni, loadStudentMentorshipRequests, loadAlumniMentorshipRequests, toast]);
  const pc = strength(user);
  const d = new Date(), hr = d.getHours();
  const gr = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const first = user.name.split(' ')[0];
  const pend = inbox.filter((r) => r.status === 'pending');
  const next = mocks.filter((m) => m.status === 'scheduled' && m.date).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const nd = next ? new Date(`${next.date}T${next.time}`) : null;

  const stats = al
    ? [['📥', 'Pending mentorship', pend.length, 'inbox', 'var(--pr)'], ['🎤', 'Interview requests', mocks.filter((m) => m.status === 'pending').length, 'mock-requests', 'var(--ac)'], ['🗂️', 'My posts', jobs.filter((j) => j.by === 'me').length, 'my-posts', 'var(--ok)'], ['👥', 'Applicants', apps.length, 'applicants', '#0ea5e9']]
    : [['🤝', 'Requests sent', reqs.length, 'requests', 'var(--pr)'], ['📄', 'Applications', apps.length, 'applications', 'var(--ac)'], ['🎤', 'Mock interviews', mocks.length, 'mock', 'var(--ok)'], ['💼', 'Open jobs', jobs.length, 'jobs', '#0ea5e9']];
  const qa = al
    ? [['inbox', '📥', 'Mentorship requests'], ['mock-requests', '🎤', 'Interview requests'], ['post', '➕', 'Post opportunity'], ['applicants', '👥', 'Applicants']]
    : [['alumni', '🔎', 'Find mentors'], ['resume', '✨', 'AI resume match'], ['mock', '🎤', 'Mock interview'], ['jobs', '💼', 'Browse jobs']];

  return (
    <>
      <div className="hb">
        <div>
          <div className="hbs">{d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1>{gr}, {first} 👋</h1>
          <p>{al ? 'Students are waiting for your guidance.' : 'Let’s move one step closer to your dream job.'}</p>
          <div className="row wrap" style={{ marginTop: 16 }}>
            {al ? <><button className="btn w" onClick={() => nav('/app/post')}>➕ Post opportunity</button><button className="btn gl" onClick={() => nav('/app/inbox')}>📥 Requests</button></>
              : <><button className="btn w" onClick={() => nav('/app/resume')}>✨ Analyze resume</button><button className="btn gl" onClick={() => nav('/app/alumni')}>🔎 Find mentors</button></>}
          </div>
        </div>
        <div className="ring" style={{ '--p': pc }}><b>{pc}%</b><span>Profile</span></div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', marginBottom: 20 }}>
        {stats.map(([i, l, v, to, c]) => <div key={l} className="card sc" style={{ '--k': c }} onClick={() => nav('/app/' + to)}><div className="sci">{i}</div><div className="scn">{v}</div><div className="mu">{l}</div></div>)}
      </div>

      <div className="dg">
        <div>
          <div><SH t="⚡ Quick actions" /><div className="qa">{qa.map(([to, i, l]) => <button key={to} onClick={() => nav('/app/' + to)}><span>{i}</span>{l}</button>)}</div></div>
          <div><SH t="💼 Latest opportunities" to="/app/jobs" /><div className="grid">{jobs.slice(0, 2).map((j) => <JobCard key={j.id} j={j} />)}</div></div>
        </div>
        <div>
          {al ? (
            <div className="card"><h3>📥 Pending requests</h3>
              {pend.slice(0, 3).map((r) => <div key={r.id} className="act"><div className="av" style={{ width: 34, height: 34, fontSize: 12 }}>{ini(r.studentId?.name || 'Student')}</div><div style={{ flex: 1, minWidth: 0 }}><b>{r.studentId?.name || 'Student profile unavailable'}</b><div className="mu" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{[r.studentId?.dept, r.studentId?.year].filter(Boolean).join(' · ') || 'Mentorship request'}</div></div></div>)}
              {!pend.length && <p className="mu" style={{ marginTop: 8 }}>All caught up 🎉</p>}
              <button className="btn sm o" style={{ marginTop: 10 }} onClick={() => nav('/app/inbox')}>Open inbox →</button>
            </div>
          ) : (
            <div className="card"><h3>📊 Application snapshot</h3>
              <div style={{ marginTop: 8 }}>
                {apps.length ? STAGES.map((s) => [s, apps.filter((a) => a.status === s).length]).filter((x) => x[1]).map(([s, n]) => <div key={s} className="row sp" style={{ padding: '6px 0' }}><span className={'tag ' + stc(s)}>{s}</span><b>{n}</b></div>) : <p className="mu">Apply to a job to see your progress here.</p>}
              </div>
            </div>
          )}
          <div className="card"><h3>📅 Next mock interview</h3>
            {next ? (
              <>
                <div className="row" style={{ marginTop: 12 }}><div className="db"><b>{nd.getDate()}</b><span>{nd.toLocaleString('en-IN', { month: 'short' })}</span></div><div style={{ flex: 1, minWidth: 0 }}><b>{next.topic}</b><div className="mu">{fmt(next.date, next.time)} · with {al ? next.who : alumni?.find((x) => x.id === next.aid)?.name || 'your alumni mentor'}</div></div></div>
                <button className="btn sm ac" style={{ marginTop: 12 }} onClick={() => join(next)}>Join room</button>
              </>
            ) : (
              <>
                <p className="mu" style={{ margin: '8px 0 12px' }}>No interview scheduled yet.</p>
                {al ? <button className="btn sm o" onClick={() => nav('/app/mock-requests')}>View requests</button> : <button className="btn sm" onClick={() => openModal(<RequestMockModal />)}>Request one</button>}
              </>
            )}
          </div>
          <div className="card">
            <div className="row sp"><h3>🔔 Recent activity</h3><button className="btn sm o" onClick={() => nav('/app/notifications')}>All</button></div>
            <div style={{ marginTop: 6 }}>
              {notes.slice(0, 4).map((n) => { const t = nty(n.x); return <div key={n.id} className="act"><div className="nic" style={{ width: 36, height: 36, fontSize: 16, background: `color-mix(in srgb,${t[2]} 16%,transparent)` }}>{t[0]}</div><div style={{ flex: 1, minWidth: 0, fontSize: 13 }}>{n.x}<div className="mu">{ago(n.t)}</div></div></div>; })}
              {!notes.length && <p className="mu">Nothing yet.</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
