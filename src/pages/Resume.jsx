import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { analyzeResume } from '../services/ai.js';
import { DEMO } from '../services/api.js';
import { PageHead } from '../components/ui.jsx';

const MAX_MB = 5;
const words = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
const kb = (n) => (n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1024 / 1024).toFixed(1) + ' MB');
const clean = (t) => t.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
const readText = (f) => (f.text ? f.text() : new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsText(f); }));

// Returns { text, pages }. PDF text keeps line breaks so the preview reads like the resume.
async function readFile(f) {
  if (!/\.pdf$/i.test(f.name)) return { text: clean(await readText(f)), pages: 0 };
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
  let out = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const c = await (await doc.getPage(i)).getTextContent();
    out += c.items.map((z) => z.str + (z.hasEOL ? '\n' : ' ')).join('') + '\n\n';
  }
  return { text: clean(out), pages: doc.numPages };
}

// Styles live here so this page works with just this one file.
const CSS = `
.rz{position:relative;display:grid;place-items:center;text-align:center;gap:8px;min-height:290px;padding:34px 20px;border:2.5px dashed color-mix(in srgb,var(--pr) 45%,transparent);border-radius:24px;cursor:pointer;transition:.3s;overflow:hidden;
 background:radial-gradient(circle at 20% 15%,color-mix(in srgb,var(--pr) 12%,transparent),transparent 55%),radial-gradient(circle at 85% 90%,color-mix(in srgb,var(--ac) 12%,transparent),transparent 55%),var(--pr2)}
.rz:hover{border-color:var(--pr);transform:translateY(-3px);box-shadow:0 18px 40px rgba(124,58,237,.18)}
.rz.drag{border-style:solid;border-color:var(--ac);transform:scale(1.015);box-shadow:0 0 0 6px color-mix(in srgb,var(--ac) 18%,transparent),0 24px 50px rgba(236,72,153,.28);background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--ac) 22%,transparent),transparent 65%),var(--pr2)}
.rzi{position:relative;width:84px;height:84px;border-radius:26px;background:linear-gradient(135deg,var(--pr),var(--ac));display:grid;place-items:center;font-size:40px;box-shadow:0 16px 34px rgba(124,58,237,.4);animation:rzf 3s ease-in-out infinite}
.rzi:before,.rzi:after{content:"";position:absolute;inset:-10px;border-radius:32px;border:2px solid var(--pr);opacity:0;animation:rzr 2.6s ease-out infinite}.rzi:after{animation-delay:1.3s}
.rz.drag .rzi{animation:rzf .8s ease-in-out infinite}
@keyframes rzf{50%{transform:translateY(-10px)}}
@keyframes rzr{0%{transform:scale(.85);opacity:.55}100%{transform:scale(1.35);opacity:0}}
.rz b{font-size:20px;letter-spacing:-.3px;margin-top:6px}.rz .rzo{color:var(--mu);font-size:13px;font-weight:600}
.rzb{display:inline-block;background:linear-gradient(135deg,var(--pr),var(--ac));color:#fff;padding:11px 26px;border-radius:12px;font-weight:700;box-shadow:0 10px 24px rgba(236,72,153,.32);transition:.25s}
.rz:hover .rzb{transform:translateY(-2px);box-shadow:0 14px 30px rgba(236,72,153,.45)}
.rzc{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px}.rzc i{font-style:normal;background:var(--sf);border:1px solid var(--bd);color:var(--mu);padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700}
.rz.busy{cursor:default}.rz.busy:hover{transform:none;box-shadow:none}
.rpb{width:min(340px,80%);height:8px;border-radius:8px;background:var(--bd);overflow:hidden;margin-top:8px}.rpb i{display:block;height:100%;width:40%;border-radius:8px;background:linear-gradient(90deg,var(--pr),var(--ac));animation:rpb 1.1s ease-in-out infinite}
@keyframes rpb{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}
.rf{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:18px;border:1.5px solid color-mix(in srgb,var(--ok) 40%,var(--bd));border-radius:20px;background:linear-gradient(135deg,color-mix(in srgb,var(--ok) 7%,var(--sf)),var(--sf));animation:rfp .45s cubic-bezier(.2,.9,.3,1.2)}
@keyframes rfp{from{transform:scale(.94);opacity:0}}
.rfi{position:relative;width:56px;height:66px;border-radius:14px;background:linear-gradient(135deg,var(--pr),var(--ac));color:#fff;display:grid;place-items:center;font-weight:800;font-size:13px;flex:none;letter-spacing:.5px;box-shadow:0 10px 22px rgba(124,58,237,.3)}
.rfi:after{content:"✓";position:absolute;right:-8px;top:-8px;width:24px;height:24px;border-radius:50%;background:var(--ok);display:grid;place-items:center;font-size:13px;border:3px solid var(--sf)}
.rfx{flex:1;min-width:180px}.rfx b{display:block;word-break:break-all}
.rmeta{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.rmeta span{background:var(--pr2);color:var(--pr);padding:3px 10px;border-radius:99px;font-size:12px;font-weight:700}
.rok{color:var(--ok);font-weight:700;font-size:13px;margin-top:6px}
.rtx{margin-top:14px;border:1.5px solid var(--bd);border-radius:16px;overflow:hidden}
.rtx summary{padding:12px 16px;font-weight:700;cursor:pointer;background:var(--pr2);list-style:none;display:flex;justify-content:space-between}
.rtx summary:after{content:"+";color:var(--pr);font-size:20px;line-height:1}.rtx[open] summary:after{content:"–"}
.rtx textarea{border:0;border-radius:0;min-height:220px;font-size:13px;line-height:1.6;resize:vertical}.rtx p{padding:10px 16px 0;font-size:12px}
.ran{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:18px}
.ran .btn{padding:14px 30px;font-size:15px;background:linear-gradient(135deg,var(--pr),var(--ac));box-shadow:0 10px 26px rgba(236,72,153,.3)}
.ran .btn:disabled{opacity:.45;box-shadow:none;transform:none;cursor:not-allowed}
.rsp{width:34px;height:34px;border:4px solid var(--pr2);border-top-color:var(--pr);border-radius:50%;animation:rss .8s linear infinite;margin:0 auto 10px}@keyframes rss{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.rzi,.rzi:before,.rzi:after,.rpb i,.rsp,.rf{animation:none}}
`;

export default function Resume() {
  const { resume: R, setResume, jobs, toast } = useApp();
  const [drag, setDrag] = useState(false);
  const [reading, setReading] = useState('');
  const input = useRef(null);
  const ai = R.ai;
  const wc = words(R.text);

  // If a file is dropped outside the drop zone, do not let the browser open it.
  useEffect(() => {
    const stop = (e) => e.preventDefault();
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => { window.removeEventListener('dragover', stop); window.removeEventListener('drop', stop); };
  }, []);

  const load = async (f) => {
    if (!f) return;
    if (!/\.(pdf|txt|md)$/i.test(f.name)) return toast('Please upload a PDF, TXT or MD file');
    if (f.size > MAX_MB * 1024 * 1024) return toast(`File must be under ${MAX_MB} MB`);
    setReading(f.name);
    try {
      const [{ text, pages }] = await Promise.all([readFile(f), new Promise((r) => setTimeout(r, 700))]);
      if (text.length < 30) throw new Error('empty');
      setResume({ text, name: f.name, size: f.size, pages, ai: null, busy: false });
      toast('Resume uploaded');
    } catch { toast('Could not read text from this file. Please upload a text-based PDF, TXT or MD file.'); }
    setReading('');
  };
  const onFile = (e) => { const f = e.target.files[0]; e.target.value = ''; load(f); };
  const onDrop = (e) => { e.preventDefault(); setDrag(false); load(e.dataTransfer.files[0]); };
  const clear = () => setResume({ text: '', name: '', size: 0, pages: 0, ai: null, busy: false });
  const run = async () => {
    if (R.text.trim().length < 80) return toast('Your resume looks too short to analyze');
    setResume((r) => ({ ...r, busy: true, ai: null }));
    try { const res = await analyzeResume(R.text, jobs); setResume((r) => ({ ...r, busy: false, ai: res })); }
    catch (e) { setResume((r) => ({ ...r, busy: false })); toast(e.message || 'AI analysis failed. Please try again.'); }
  };
  const ext = (R.name.split('.').pop() || 'file').toUpperCase();

  return (
    <>
      <style>{CSS}</style>
      <PageHead icon="✨" title="Resume & AI Match" sub="Upload your resume. The engine finds matching jobs, analyses skill gaps and suggests what to learn." />
      <div className="card" style={{ padding: 22 }}>
        <input ref={input} id="rfile" type="file" accept=".pdf,.txt,.md" hidden onChange={onFile} />

        {reading ? (
          <div className="rz busy">
            <div className="rsp" />
            <b>Reading your resume...</b>
            <span className="rzo">{reading}</span>
            <div className="rpb"><i /></div>
          </div>
        ) : R.name ? (
          <>
            <div className="rf">
              <div className="rfi">{ext}</div>
              <div className="rfx">
                <b>{R.name}</b>
                <div className="rmeta"><span>{kb(R.size || 0)}</span>{R.pages > 0 && <span>{R.pages} {R.pages > 1 ? 'pages' : 'page'}</span>}<span>{wc} words</span></div>
                <div className="rok">✓ Uploaded. Ready to analyze</div>
              </div>
              <div className="row wrap">
                <button className="btn sm o" onClick={() => input.current.click()}>Replace</button>
                <button className="btn sm er" onClick={clear}>Remove</button>
              </div>
            </div>
            <details className="rtx">
              <summary>👁 View extracted text</summary>
              <p className="mu">Check that the text looks right. You can edit it if something was extracted wrongly.</p>
              <textarea value={R.text} onChange={(e) => setResume({ ...R, text: e.target.value, ai: null })} />
            </details>
          </>
        ) : (
          <label htmlFor="rfile" className={'rz' + (drag ? ' drag' : '')} onDragEnter={(e) => { e.preventDefault(); setDrag(true); }} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDrag(false); }} onDrop={onDrop}>
            <div className="rzi">{drag ? '📥' : '📄'}</div>
            <b>{drag ? 'Drop it here!' : 'Drag & drop your resume here'}</b>
            <span className="rzo">{drag ? 'Release to upload' : 'or'}</span>
            {!drag && <span className="rzb">Browse files</span>}
            <div className="rzc"><i>PDF</i><i>TXT</i><i>MD</i><i>Max {MAX_MB} MB</i></div>
          </label>
        )}

        <div className="ran">
          <button className="btn" disabled={R.busy || !!reading || !R.text.trim()} onClick={run}>{R.busy ? 'Analyzing...' : '✨ Analyze with AI'}</button>
          {!R.name && !reading && <span className="mu" style={{ fontSize: 13 }}>Upload your resume to enable analysis</span>}
          {DEMO && <span className="mu" style={{ fontSize: 12 }}>Demo mode: built-in rule-based analyzer until the AI endpoint is connected.</span>}
        </div>
      </div>

      {R.busy && <div className="card empty" style={{ marginTop: 16 }}><div className="rsp" />Analyzing your resume...</div>}
      {ai && (
        <>
          <h2 style={{ marginTop: 22 }}>Detected skills</h2>
          <div className="card">{(ai.skills || []).map((s) => <span key={s} className="tag">{s}</span>)}<p className="mu" style={{ marginTop: 8 }}>{ai.summary}</p></div>
          <h2 style={{ marginTop: 22 }}>Job matches</h2>
          <div className="grid">
            {ai.matches.map((m) => {
              const j = jobs.find((x) => x.id === m.id);
              if (!j) return null;
              const sc = Math.max(0, Math.min(100, Math.round(Number(m.score) || 0)));
              const col = sc >= 70 ? 'var(--ok)' : sc >= 40 ? 'var(--wa)' : 'var(--er)';
              return (
                <div key={m.id} className="card">
                  <div className="row sp"><h3>{j.ti}</h3><b style={{ color: col }}>{sc}%</b></div>
                  <div className="mu">{j.c} · {j.l}</div>
                  <div className="bar"><i style={{ width: sc + '%', background: col }} /></div>
                  <p style={{ margin: '10px 0', fontSize: 13 }}>{m.reason}</p>
                  {(m.missing || []).map((s) => <span key={s} className="tag pending">{s}</span>)}
                </div>
              );
            })}
          </div>
          <h2 style={{ marginTop: 22 }}>Skill gap analysis</h2>
          <div className="card tw">
            {ai.gaps.length ? (
              <table><thead><tr><th>Skill</th><th>Priority</th><th>Why it matters</th></tr></thead>
                <tbody>{ai.gaps.map((g) => (
                  <tr key={g.skill}><td><b>{g.skill}</b></td><td><span className={'tag ' + (g.priority === 'High' ? 'rejected' : g.priority === 'Medium' ? 'pending' : 'accepted')}>{g.priority}</span></td><td style={{ whiteSpace: 'normal', minWidth: 220 }}>{g.why}</td></tr>
                ))}</tbody></table>
            ) : <div className="empty">No major gaps found. Great profile!</div>}
          </div>
          <h2 style={{ marginTop: 22 }}>Learning recommendations</h2>
          <div className="grid">
            {ai.learning.map((l) => (
              <div key={l.skill} className="card h"><span className="tag">{l.type}</span><h3 style={{ margin: '8px 0 4px' }}>{l.skill}</h3><p style={{ fontSize: 13 }}>{l.resource}</p><div className="mu" style={{ marginTop: 6 }}>⏱ {l.duration}</div></div>
            ))}
          </div>
        </>
      )}
    </>
  );
}