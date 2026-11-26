import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { useConfirm } from '../components/ui.jsx';
import { CHK, imgToDataUrl, ini, strength } from '../utils.js';

// [key, label, type|options[], placeholder, required]
const PS = {
  intro: { t: 'Edit intro', f: [['name', 'Full name', 'text', '', 1], ['headline', 'Headline', 'text', 'e.g. CSE student | React developer'], ['location', 'Location', 'text', 'City, State'], ['dept', 'Department'], ['year', 'Year'], ['company', 'Company'], ['jobrole', 'Job role'], ['phone', 'Phone', 'tel'], ['linkedin', 'LinkedIn URL', 'url', 'https://linkedin.com/in/your-name'], ['github', 'GitHub URL', 'url', 'https://github.com/your-name'], ['portfolio', 'Portfolio / website', 'url', 'https://'], ['open', 'Open to', ['', 'Internships', 'Jobs', 'Internships & jobs', 'Mentoring', 'Mock interviews']]] },
  about: { t: 'Edit about', f: [['bio', 'About you', 'area', 'Write a short summary about yourself']] },
  skills: { t: 'Edit skills', f: [['skills', 'Skills (comma separated)', 'text', 'React, Python, SQL']] },
  exp: { t: 'Experience', list: 'exp', f: [['ti', 'Title', 'text', '', 1], ['co', 'Company', 'text', '', 1], ['from', 'From', 'text', 'e.g. Jun 2024'], ['to', 'To', 'text', 'e.g. Present'], ['ds', 'Description', 'area']] },
  edu: { t: 'Education', list: 'edu', f: [['sc', 'School / College', 'text', '', 1], ['dg', 'Degree', 'text', 'e.g. B.E.'], ['fl', 'Field of study'], ['from', 'From'], ['to', 'To']] },
  cert: { t: 'Certification', list: 'certs', f: [['nm', 'Certification', 'text', '', 1], ['by', 'Issued by'], ['yr', 'Year']] },
  proj: { t: 'Project', list: 'projs', f: [['nm', 'Project name', 'text', '', 1], ['link', 'Project link', 'url', 'https://'], ['ds', 'Description', 'area']] },
};

function FormModal({ title, fields, vals, onSave }) {
  const { closeModal, toast } = useApp();
  const [v, setV] = useState({ ...vals });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const save = async () => {
    let er = '';
    const out = {};
    fields.forEach(([k, l, t, , req]) => {
      const x = String(v[k] || '').trim();
      out[k] = x;
      if (req && !x) er = l + ' is required';
      else if (t === 'url' && x && !/^https?:\/\/\S+$/i.test(x)) er = l + ' must start with http:// or https://';
      else if (t === 'tel' && x && !/^[+\d][\d\s-]{6,}$/.test(x)) er = 'Enter a valid phone number';
    });
    if (er) return setErr(er);
    setSaving(true);
    try {
      await onSave(out);
      closeModal();
      toast('Saved');
    } catch (error) {
      setErr(error.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <>
      <h2>{title}</h2>
      {fields.map(([k, l, t, ph]) => (
        <div key={k}>
          <label>{l}</label>
          {Array.isArray(t) ? <select value={v[k] || ''} onChange={(e) => setV({ ...v, [k]: e.target.value })}>{t.map((o) => <option key={o} value={o}>{o || 'Select'}</option>)}</select>
            : t === 'area' ? <textarea rows="4" value={v[k] || ''} placeholder={ph} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
            : <input type={t || 'text'} value={v[k] || ''} placeholder={ph} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}
        </div>
      ))}
      <div className="err">{err}</div>
      <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}><button className="btn o" onClick={closeModal} disabled={saving}>Cancel</button><button className="btn" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></div>
    </>
  );
}

const Sec = ({ title, action, children }) => (
  <div className="card" style={{ marginTop: 14 }}><div className="row sp"><h3>{title}</h3>{action}</div><div style={{ marginTop: 8 }}>{children}</div></div>
);
const isUrl = (u) => /^https?:\/\//i.test(u || '');

export default function Profile() {
  const { user: p, updateProfile, openModal, toast } = useApp();
  const confirm = useConfirm();
  const al = p.role === 'alumni';
  const pc = strength(p);
  const miss = CHK.filter((c) => !c[1](p)).map((c) => c[0]);

  const edit = (k, i) => {
    const c = PS[k];
    let fl = c.f;
    if (k === 'intro') {
      if (!al) fl = fl.filter((f) => f[0] !== 'company' && f[0] !== 'jobrole');
      fl = fl.map((f) => (f[0] === 'year' ? ['year', al ? 'Graduation year' : 'Current year'] : f));
    }
    const vals = c.list ? (i !== undefined ? p[c.list][i] : {}) : p;
    openModal(<FormModal title={(c.list && i === undefined ? 'Add ' : '') + c.t} fields={fl} vals={vals} onSave={(out) => {
      if (c.list) { const arr = [...p[c.list]]; if (i !== undefined) arr[i] = out; else arr.push(out); return updateProfile({ [c.list]: arr }); }
      return updateProfile(out);
    }} />);
  };
  const remove = (k, i) => confirm('Remove entry', 'Remove this entry from your profile?', async () => {
    const l = PS[k].list;
    try { await updateProfile({ [l]: p[l].filter((_, j) => j !== i) }); toast('Removed'); }
    catch (error) { toast(error.message); }
  });
  const upload = (key, w, h, max) => async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > max * 1024 * 1024) return toast(`Image must be under ${max} MB`);
    try { await updateProfile({ [key]: await imgToDataUrl(f, w, h, key === 'banner' ? 0.82 : 0.85) }); toast(key === 'banner' ? 'Cover photo updated' : 'Photo updated'); }
    catch (er) { toast(er.message); }
  };
  const List = ({ k, arr, render }) => arr.length ? arr.map((x, i) => (
    <div key={i} className="pli"><div>{render(x)}</div><div className="row"><button className="btn sm o" onClick={() => edit(k, i)}>Edit</button><button className="btn sm er" onClick={() => remove(k, i)}>✕</button></div></div>
  )) : <p className="mu">Nothing added yet.</p>;
  const links = [['LinkedIn', p.linkedin], ['GitHub', p.github], ['Portfolio', p.portfolio]].filter((x) => isUrl(x[1]));
  const sk = (p.skills || '').split(',').map((s) => s.trim()).filter(Boolean);
  const meta = [p.location, p.dept, p.year && (al ? 'Batch of ' : 'Year ') + p.year].filter(Boolean).join(' · ');

  return (
    <div style={{ maxWidth: 820 }}>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ height: 150, position: 'relative', background: p.banner ? `url(${p.banner}) center/cover` : 'linear-gradient(135deg,var(--pr),var(--ac))' }}>
          <label className="btn sm cvb" htmlFor="bn" style={{ top: 12, cursor: 'pointer' }}>📷 {p.banner ? 'Change cover' : 'Add cover photo'}</label>
          {p.banner && <button className="btn sm cvb" style={{ top: 52 }} onClick={async () => {
            try { await updateProfile({ banner: '' }); toast('Cover removed'); }
            catch (error) { toast(error.message); }
          }}>Remove cover</button>}
          <input type="file" id="bn" accept="image/*" hidden onChange={upload('banner', 1200, 300, 8)} />
        </div>
        <div style={{ padding: '0 22px 22px' }}>
          <div className="row sp wrap" style={{ alignItems: 'flex-end' }}>
            <div className="pav">{p.photo ? <img src={p.photo} alt="Profile" /> : ini(p.name)}</div>
            <div className="row wrap" style={{ marginTop: 12 }}>
              <label className="btn sm" htmlFor="ph" style={{ cursor: 'pointer' }}>{p.photo ? 'Change photo' : 'Upload photo'}</label>
              {p.photo && <button className="btn sm o" onClick={async () => {
                try { await updateProfile({ photo: '' }); toast('Photo removed'); }
                catch (error) { toast(error.message); }
              }}>Remove</button>}
              <input type="file" id="ph" accept="image/*" hidden onChange={upload('photo', 256, 256, 5)} />
              <button className="btn sm o" onClick={() => edit('intro')}>Edit intro</button>
            </div>
          </div>
          <h1 style={{ fontSize: 24, marginTop: 10 }}>{p.name}</h1>
          <div>{p.headline || (al && p.jobrole ? p.jobrole + (p.company ? ' at ' + p.company : '') : 'Add a headline to tell people who you are')}</div>
          <div className="mu" style={{ marginTop: 4 }}>{meta}</div>
          {p.open && <span className="tag accepted" style={{ marginTop: 8 }}>Open to: {p.open}</span>}
          <div className="row wrap" style={{ marginTop: 10 }}>{links.map(([l, u]) => <a key={l} className="tag" href={u} target="_blank" rel="noopener noreferrer">{l} ↗</a>)}</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="row sp"><h3>Profile strength</h3><b style={{ color: 'var(--pr)' }}>{pc}%</b></div>
        <div className="bar"><i style={{ width: pc + '%' }} /></div>
        <p className="mu" style={{ marginTop: 8 }}>{miss.length ? 'Add: ' + miss.join(', ') : 'All set! Your profile is complete.'}</p>
      </div>

      <Sec title="About" action={<button className="btn sm o" onClick={() => edit('about')}>Edit</button>}>{p.bio ? <p style={{ whiteSpace: 'pre-wrap' }}>{p.bio}</p> : <p className="mu">Tell people about yourself.</p>}</Sec>
      <Sec title="Experience" action={<button className="btn sm" onClick={() => edit('exp')}>+ Add</button>}>
        <List k="exp" arr={p.exp} render={(x) => <><b>{x.ti}</b><div className="mu">{x.co}{x.from || x.to ? ` · ${x.from || ''} – ${x.to || ''}` : ''}</div>{x.ds && <p style={{ fontSize: 14 }}>{x.ds}</p>}</>} />
      </Sec>
      <Sec title="Education" action={<button className="btn sm" onClick={() => edit('edu')}>+ Add</button>}>
        <List k="edu" arr={p.edu} render={(x) => <><b>{x.sc}</b><div className="mu">{[x.dg, x.fl].filter(Boolean).join(', ')}{x.from || x.to ? ` · ${x.from || ''} – ${x.to || ''}` : ''}</div></>} />
      </Sec>
      <Sec title="Skills" action={<button className="btn sm o" onClick={() => edit('skills')}>Edit</button>}>{sk.length ? sk.map((s) => <span key={s} className="tag">{s}</span>) : <p className="mu">Add your skills.</p>}</Sec>
      <Sec title="Certifications" action={<button className="btn sm" onClick={() => edit('cert')}>+ Add</button>}>
        <List k="cert" arr={p.certs} render={(x) => <><b>{x.nm}</b><div className="mu">{[x.by, x.yr].filter(Boolean).join(' · ')}</div></>} />
      </Sec>
      <Sec title="Projects" action={<button className="btn sm" onClick={() => edit('proj')}>+ Add</button>}>
        <List k="proj" arr={p.projs} render={(x) => <><b>{x.nm}</b>{isUrl(x.link) && <> <a href={x.link} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--pr)', fontSize: 13 }}>View ↗</a></>}{x.ds && <p className="mu">{x.ds}</p>}</>} />
      </Sec>
      <Sec title="Contact info"><div>✉ {p.email}</div>{p.phone && <div style={{ marginTop: 4 }}>☎ {p.phone}</div>}</Sec>
    </div>
  );
}
