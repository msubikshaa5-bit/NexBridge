import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { request } from '../services/api.js';
import { JOBS0, INBOX0, NOTES0 } from '../data/demo.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
const cap = (s) => s.replace(/\W/g, ' ').replace(/^./, (c) => c.toUpperCase());
const BLANK = { headline: '', location: '', phone: '', linkedin: '', github: '', portfolio: '', open: '', photo: '', banner: '', exp: [], edu: [], certs: [], projs: [], dept: '', year: '', company: '', jobrole: '', skills: '', bio: '' };

export function AppProvider({ children }) {
  const [user, setUser] = useState(null); // authenticated user
  const [authLoading, setAuthLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('nexbridge_token');
    if (!token) { setAuthLoading(false); return; }
    request('/api/auth/me', { token })
      .then(({ user }) => setUser({ ...BLANK, ...user, id: user.id || user._id }))
      .catch(() => localStorage.removeItem('nexbridge_token'))
      .finally(() => setAuthLoading(false));
  }, []);
  const [jobs, setJobs] = useState(JOBS0);
  const [reqs, setReqs] = useState([]); // student's mentorship requests
  const [inbox, setInbox] = useState(INBOX0); // alumni's incoming requests
  const [notes, setNotes] = useState(NOTES0);
  const [apps, setApps] = useState([]);
  const [mocks, setMocks] = useState([]);
  const [resume, setResume] = useState({ text: '', name: '', ai: null, busy: false });
  const [toasts, setToasts] = useState([]);
  const [modal, setModal] = useState(null);

  const toast = useCallback((m) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, m }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);
  const notify = (x) => setNotes((n) => [{ id: Date.now() + Math.random(), x, r: false, t: Date.now() }, ...n]);
  const openModal = (node) => setModal(node);
  const closeModal = () => setModal(null);

  const login = async ({ name, email, password, role, isRegister }) => {
  const endpoint = isRegister
    ? '/api/auth/register'
    : '/api/auth/login';

  const data = await request(endpoint, {
    method: 'POST',
    body: { name, email, password, role },
  });

  localStorage.setItem('nexbridge_token', data.token);

  setUser({
    ...BLANK,
    ...data.user,
    id: data.user.id || data.user._id,
  });

  return data;
};

const logout = () => {
  localStorage.removeItem('nexbridge_token');
  setUser(null);
  setModal(null);
};
  // TODO(api): PUT the profile (and photo/banner uploads) to the server, then update from the response
  const updateProfile = (patch) => setUser((u) => ({ ...u, ...patch }));

  const apply = (j) => {
    if (user.role !== 'student') { toast('Only students can apply'); return false; }
    if (apps.some((a) => a.jid === j.id)) { toast('You already applied to this job'); return false; }
    setApps((a) => [{ id: Date.now(), jid: j.id, status: 'Applied', date: new Date().toLocaleDateString('en-IN'), who: user.name }, ...a]);
    notify(`Application submitted for ${j.ti} at ${j.c}`);
    toast('Application submitted');
    return true;
  };
  const updateMock = (id, p) => setMocks((ms) => ms.map((m) => (m.id === id ? { ...m, ...(typeof p === 'function' ? p(m) : p) } : m)));

  return (
    <Ctx.Provider value={{ user, authLoading, login, logout, updateProfile, jobs, setJobs, reqs, setReqs, inbox, setInbox, notes, setNotes, notify, apps, setApps, apply, mocks, setMocks, updateMock, resume, setResume, toasts, toast, modal, openModal, closeModal }}>
      {children}
    </Ctx.Provider>
  );
}
