export const ini = (n) => (n || '?').split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
export const stc = (s) => (s === 'Rejected' ? 'rejected' : ['Shortlisted', 'Interview', 'Offer'].includes(s) ? 'accepted' : 'pending');
export const mtc = (s) => ({ pending: 'pending', scheduled: 'accepted', completed: 'accepted', declined: 'rejected' }[s]);
export const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
export const hue = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
export const grad = (s) => `linear-gradient(135deg,hsl(${hue(s)} 70% 55%),hsl(${(hue(s) + 50) % 360} 75% 60%))`;
export const today = () => new Date().toISOString().slice(0, 10);
export const fmt = (d, t) => new Date(`${d}T${t}`).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
export function ago(t) {
  const s = (Date.now() - t) / 1000;
  return s < 60 ? 'Just now' : s < 3600 ? Math.floor(s / 60) + ' min ago' : s < 86400 ? Math.floor(s / 3600) + ' h ago' : Math.floor(s / 86400) + ' d ago';
}
// notification type: [icon, label, color, group]
export function nty(x) {
  const s = x.toLowerCase();
  return /feedback/.test(s) ? ['⭐', 'Feedback', '#f59e0b', 'interview']
    : /interview/.test(s) ? ['🎤', 'Interview', 'var(--pr)', 'interview']
    : /application|applied/.test(s) ? ['📄', 'Application', '#0ea5e9', 'app']
    : /mentor/.test(s) ? ['🤝', 'Mentorship', 'var(--ac)', 'mentor']
    : /internship|job|posted|opportunit/.test(s) ? ['💼', 'Opportunity', 'var(--ok)', 'job']
    : ['🔔', 'Update', 'var(--mu)', 'other'];
}
export const CHK = [
  ['Profile photo', (p) => p.photo], ['Headline', (p) => p.headline], ['Location', (p) => p.location], ['About', (p) => p.bio],
  ['Skills', (p) => p.skills], ['LinkedIn link', (p) => p.linkedin], ['Experience', (p) => p.exp.length], ['Education', (p) => p.edu.length],
];
export const strength = (p) => Math.round((CHK.filter((c) => c[1](p)).length / CHK.length) * 100);

// Reads an image file, crops to the ratio (cover) and returns a compressed JPEG data URL.
export function imgToDataUrl(file, w, h, q = 0.85) {
  return new Promise((res, rej) => {
    if (!file.type.startsWith('image/')) return rej(new Error('Please choose an image file'));
    const r = new FileReader();
    r.onerror = () => rej(new Error('Could not read this file'));
    r.onload = () => {
      const im = new Image();
      im.onerror = () => rej(new Error('Could not read this image'));
      im.onload = () => {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        let sw = im.width, sh = (sw * h) / w;
        if (sh > im.height) { sh = im.height; sw = (sh * w) / h; }
        c.getContext('2d').drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 0, 0, w, h);
        res(c.toDataURL('image/jpeg', q));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
