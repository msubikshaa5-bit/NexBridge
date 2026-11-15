import { useApp } from '../context/AppContext.jsx';
import { STAGES } from '../data/demo.js';
import { grad } from '../utils.js';
export { ini, stc } from '../utils.js';

export const PageHead = ({ icon, title, sub, children }) => (
  <div className="ph"><div className="phi">{icon}</div><div className="phx"><h1>{title}</h1><p className="mu">{sub}</p></div><div className="row wrap">{children}</div></div>
);
export const Emp = ({ icon, title, text, children }) => (
  <div className="card em"><div className="emi">{icon}</div><h3>{title}</h3><p className="mu">{text}</p>{children}</div>
);
export const Chip = ({ c = '', children }) => <span className={'tag ' + c}>{children}</span>;
export const Logo = ({ name }) => <div className="lg" style={{ background: grad(name) }}>{(name || '?')[0].toUpperCase()}</div>;

export function ConfirmBox({ title, msg, onOk }) {
  const { closeModal } = useApp();
  return (
    <>
      <h2>{title}</h2>
      <p className="mu">{msg}</p>
      <div className="row" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
        <button className="btn o" onClick={closeModal}>Cancel</button>
        <button className="btn ac" onClick={() => { closeModal(); onOk(); }}>Confirm</button>
      </div>
    </>
  );
}
export function useConfirm() {
  const { openModal } = useApp();
  return (title, msg, onOk) => openModal(<ConfirmBox title={title} msg={msg} onOk={onOk} />);
}

export function Stepper({ status }) {
  const i = STAGES.indexOf(status), rj = status === 'Rejected';
  return (
    <div className={'pipe' + (rj ? ' rj' : '')}>
      {STAGES.slice(0, 5).map((s, k) => (
        <div key={s} className={'stp' + (!rj && k <= i ? ' on' : '') + (!rj && k < i ? ' dn' : '')}><i /><span>{s}</span></div>
      ))}
    </div>
  );
}
