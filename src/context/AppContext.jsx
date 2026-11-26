import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { request } from '../services/api.js';
import { JOBS0, NOTES0 } from '../data/demo.js';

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
  const [students, setStudents] = useState(null);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState('');
  const studentsCache = useRef(null);
  const studentsRequest = useRef(null);
  const [alumni, setAlumni] = useState(null);
  const [alumniLoading, setAlumniLoading] = useState(false);
  const [alumniError, setAlumniError] = useState('');
  const alumniCache = useRef(null);
  const alumniRequest = useRef(null);
  const studentMentorshipRequest = useRef(null);
  const alumniMentorshipRequest = useRef(null);
  const [reqs, setReqs] = useState([]); // student's mentorship requests
  const [inbox, setInbox] = useState([]);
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
  const loadStudents = useCallback(() => {
    const token = localStorage.getItem('nexbridge_token');
    if (!token) return Promise.resolve(null);
    if (studentsCache.current && studentsCache.current.token === token) {
      return Promise.resolve(studentsCache.current.data);
    }
    if (studentsRequest.current && studentsRequest.current.token === token) {
      return studentsRequest.current.promise;
    }

    setStudentsLoading(true);
    setStudentsError('');
    const promise = request('/api/users/students', { token })
      .then(({ students: result }) => {
        if (localStorage.getItem('nexbridge_token') === token) {
          studentsCache.current = { token, data: result };
          setStudents(result);
        }
        return result;
      })
      .catch((error) => {
        if (localStorage.getItem('nexbridge_token') === token) setStudentsError(error.message);
        return null;
      })
      .finally(() => {
        if (studentsRequest.current && studentsRequest.current.promise === promise) {
          studentsRequest.current = null;
          setStudentsLoading(false);
        }
      });
    studentsRequest.current = { token, promise };
    return promise;
  }, []);
  const loadAlumni = useCallback(() => {
    const token = localStorage.getItem('nexbridge_token');
    if (!token) return Promise.resolve(null);
    if (alumniCache.current && alumniCache.current.token === token) {
      return Promise.resolve(alumniCache.current.data);
    }
    if (alumniRequest.current && alumniRequest.current.token === token) {
      return alumniRequest.current.promise;
    }

    setAlumniLoading(true);
    setAlumniError('');
    const promise = request('/api/users/alumni', { token })
      .then(({ alumni: result }) => {
        if (localStorage.getItem('nexbridge_token') === token) {
          alumniCache.current = { token, data: result };
          setAlumni(result);
        }
        return result;
      })
      .catch((error) => {
        if (localStorage.getItem('nexbridge_token') === token) setAlumniError(error.message);
        return null;
      })
      .finally(() => {
        if (alumniRequest.current && alumniRequest.current.promise === promise) {
          alumniRequest.current = null;
          setAlumniLoading(false);
        }
      });
    alumniRequest.current = { token, promise };
    return promise;
  }, []);
  const loadStudentMentorshipRequests = useCallback(() => {
    const token = localStorage.getItem('nexbridge_token');
    if (!token) return Promise.resolve([]);
    if (studentMentorshipRequest.current && studentMentorshipRequest.current.token === token) {
      return studentMentorshipRequest.current.promise;
    }

    const promise = request('/api/mentorship/student', { token })
      .then(({ requests }) => {
        if (localStorage.getItem('nexbridge_token') === token) {
          const next = requests.map((item) => ({ id: item.id, aid: item.alumniId, status: item.status }));
          setReqs(next);
          return next;
        }
        return [];
      })
      .finally(() => {
        if (studentMentorshipRequest.current && studentMentorshipRequest.current.promise === promise) {
          studentMentorshipRequest.current = null;
        }
      });
    studentMentorshipRequest.current = { token, promise };
    return promise;
  }, []);
  const loadAlumniMentorshipRequests = useCallback(() => {
    const token = localStorage.getItem('nexbridge_token');
    if (!token || !user?.id) return Promise.resolve([]);
    if (alumniMentorshipRequest.current && alumniMentorshipRequest.current.token === token) {
      return alumniMentorshipRequest.current.promise;
    }

    const promise = request(`/api/mentorship/alumni/${user.id}`, { token })
      .then(({ requests }) => {
        if (localStorage.getItem('nexbridge_token') === token) {
          setInbox(requests);
          return requests;
        }
        return [];
      })
      .finally(() => {
        if (alumniMentorshipRequest.current && alumniMentorshipRequest.current.promise === promise) {
          alumniMentorshipRequest.current = null;
        }
      });
    alumniMentorshipRequest.current = { token, promise };
    return promise;
  }, [user?.id]);
  const createMentorshipRequest = async (alumniId) => {
    const token = localStorage.getItem('nexbridge_token');
    const { request: created } = await request('/api/mentorship/request', {
      method: 'POST',
      body: { alumniId },
      token,
    });
    const next = { id: created._id || created.id, aid: created.alumniId, status: created.status };
    setReqs((current) => [...current.filter((item) => item.aid !== next.aid), next]);
    return next;
  };
  const updateMentorshipRequest = async (requestId, status) => {
    const token = localStorage.getItem('nexbridge_token');
    const { request: updated } = await request(`/api/mentorship/status/${requestId}`, {
      method: 'PUT',
      body: { status },
      token,
    });
    setInbox((current) => current.map((item) => item.id === requestId ? { ...item, status: updated.status } : item));
    setReqs((current) => current.map((item) => item.id === requestId ? { ...item, status: updated.status } : item));
    return updated;
  };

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
  const updateProfile = async (patch) => {
    const token = localStorage.getItem('nexbridge_token');
    const { user: updatedUser } = await request('/api/profile', {
      method: 'PUT',
      body: patch,
      token,
    });
    const nextUser = { ...BLANK, ...updatedUser, id: updatedUser.id || updatedUser._id };
    setUser(nextUser);
    return nextUser;
  };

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
    <Ctx.Provider value={{ user, authLoading, login, logout, updateProfile, jobs, setJobs, students, setStudents, studentsLoading, studentsError, loadStudents, alumni, setAlumni, alumniLoading, alumniError, loadAlumni, reqs, loadStudentMentorshipRequests, createMentorshipRequest, inbox, loadAlumniMentorshipRequests, updateMentorshipRequest, notes, setNotes, notify, apps, setApps, apply, mocks, setMocks, updateMock, resume, setResume, toasts, toast, modal, openModal, closeModal }}>
      {children}
    </Ctx.Provider>
  );
}
