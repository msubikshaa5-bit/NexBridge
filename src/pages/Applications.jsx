import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { STAGES } from '../data/demo.js';
import { Chip, Emp, Logo, PageHead, Stepper, useConfirm } from '../components/ui.jsx';
import { ini, stc } from '../utils.js';

export function MyApplications() {
  const { apps, setApps, jobs, toast } = useApp();
  const confirm = useConfirm();
  const nav = useNavigate();
  const n = (s) => apps.filter((a) => a.status === s).length;
  return (
    <>
      <PageHead icon="📄" title="My Applications" sub="Track every job you applied to"><Chip>{apps.length} total</Chip><Chip c="accepted">{n('Shortlisted')} shortlisted</Chip><Chip c="accepted">{n('Interview')} interview</Chip></PageHead>
      {apps.length ? (
        <div className="lst">
          {apps.map((a) => {
            const j = jobs.find((x) => x.id === a.jid) || { ti: 'Removed post', c: '?' };
            return (
              <div key={a.id} className="card h">
                <div className="row sp wrap"><div className="row"><Logo name={j.c} /><div><h3>{j.ti}</h3><div className="mu">{j.c} · Applied {a.date}</div></div></div><span className={'tag ' + stc(a.status)}>{a.status}</span></div>
                <Stepper status={a.status} />
                <button className="btn sm o" onClick={() => confirm('Withdraw application', 'Remove this application?', () => { setApps((l) => l.filter((x) => x.id !== a.id)); toast('Application withdrawn'); })}>Withdraw</button>
              </div>
            );
          })}
        </div>
      ) : <Emp icon="📄" title="No applications yet" text="Find an opportunity and apply in one click."><button className="btn" onClick={() => nav('/app/jobs')}>Browse jobs</button></Emp>}
    </>
  );
}

export function Applicants() {
  const { apps, setApps, jobs, notify, toast } = useApp();
  const nav = useNavigate();
  const change = (a, status) => {
    // TODO(api): PATCH the application status when the backend supports it
    setApps((l) => l.map((x) => (x.id === a.id ? { ...x, status } : x)));
    const j = jobs.find((x) => x.id === a.jid) || { ti: 'job', c: '' };
    notify(`Your application for ${j.ti} at ${j.c} is now: ${status}`);
    toast('Status updated');
  };
  return (
    <>
      <PageHead icon="👥" title="Applicants" sub="Update status. The student is notified instantly."><Chip>{apps.length} total</Chip></PageHead>
      {apps.length ? (
        <div className="lst">
          {apps.map((a) => {
            const j = jobs.find((x) => x.id === a.jid) || { ti: '-', c: '' };
            return (
              <div key={a.id} className="card h">
                <div className="row sp wrap">
                  <div className="row"><div className="av">{ini(a.who)}</div><div><h3>{a.who}</h3><div className="mu">Applied for {j.ti} · {j.c} · {a.date}</div></div></div>
                  <select style={{ width: 'auto' }} value={a.status} onChange={(e) => change(a, e.target.value)}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
                </div>
                <Stepper status={a.status} />
              </div>
            );
          })}
        </div>
      ) : <Emp icon="👥" title="No applicants yet" text="Post an opportunity to start receiving applications."><button className="btn" onClick={() => nav('/app/post')}>Post opportunity</button></Emp>}
    </>
  );
}
