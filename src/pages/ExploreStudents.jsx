import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { PageHead } from '../components/ui.jsx';
import { request } from '../services/api.js';
import { ini } from '../utils.js';

export default function ExploreStudents() {
  const { toast, students, setStudents, studentsLoading, studentsError, loadStudents } = useApp();
  const [connecting, setConnecting] = useState({});

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const connect = async (student) => {
    setConnecting((current) => ({ ...current, [student.id]: true }));
    try {
      const { request: connectionRequest } = await request(`/api/users/students/${student.id}/connect`, {
        method: 'POST',
        body: {},
        token: localStorage.getItem('nexbridge_token')
      });
      setStudents((current) => current.map((item) => item.id === student.id
        ? { ...item, connectionStatus: connectionRequest.status }
        : item));
      toast('Connection request sent');
    } catch (err) {
      toast(err.message);
    } finally {
      setConnecting((current) => ({ ...current, [student.id]: false }));
    }
  };

  return (
    <>
      <PageHead icon="🎓" title="Explore Students" sub="Discover students and connect with them." />
      {studentsLoading ? <p className="mu">Loading student profiles...</p>
        : studentsError ? <div className="card err">{studentsError}</div>
          : students && students.length ? (
            <div className="grid">
              {students.map((student) => {
                const skills = (student.skills || '').split(',').map((skill) => skill.trim()).filter(Boolean);
                return (
                  <div className="card" key={student.id}>
                    <div className="row">
                      {student.photo ? <img className="av" src={student.photo} alt="" /> : <div className="av">{ini(student.name)}</div>}
                      <div><h3 style={{ margin: 0 }}>{student.name}</h3><div className="mu">{student.headline || [student.dept, student.year].filter(Boolean).join(' · ') || 'Student'}</div></div>
                    </div>
                    {student.bio && <p className="mu" style={{ margin: '10px 0' }}>{student.bio}</p>}
                    <div>{skills.length ? skills.map((skill) => <span className="tag" key={skill}>{skill}</span>) : <span className="mu">No skills added yet.</span>}</div>
                    <div style={{ marginTop: 14 }}>
                      {student.connectionStatus
                        ? <span className={'tag ' + student.connectionStatus}>{student.connectionStatus === 'pending' ? 'Request sent' : student.connectionStatus}</span>
                        : <button className="btn sm" disabled={connecting[student.id]} onClick={() => connect(student)}>{connecting[student.id] ? 'Sending...' : 'Connect'}</button>}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : students ? <p className="mu">No student profiles found.</p> : null}
    </>
  );
}
