import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// Public landing page. Buttons open the login/register page with the matching role.
export default function Landing() {
  const nav = useNavigate();
  const root = useRef(null);
  const go = (k) => (e) => { e.preventDefault(); nav('/login', { state: { reg: k !== 'login', role: k === 'alumni' ? 'alumni' : k === 'student' ? 'student' : undefined } }); };

  useEffect(() => {
    const el = root.current, cleanups = [];
    const rv = el.querySelectorAll('.l-rv');
    if (!('IntersectionObserver' in window)) rv.forEach((e) => e.classList.add('l-in'));
    else {
      const o = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('l-in'); o.unobserve(x.target); } }), { threshold: 0.12 });
      rv.forEach((e, i) => { e.style.transitionDelay = (i % 3) * 90 + 'ms'; o.observe(e); });
      cleanups.push(() => o.disconnect());
    }
    const nv = el.querySelector('nav'), pg = el.querySelector('.l-prog');
    const onScroll = () => {
      nv.classList.toggle('l-sc', window.scrollY > 10);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      pg.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener('scroll', onScroll));
    const rot = el.querySelector('#lrot'), W = ['career', 'mentor', 'offer', 'future'];
    let wi = 0;
    if (!window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
      const t = setInterval(() => { rot.classList.add('l-out'); setTimeout(() => { wi = (wi + 1) % W.length; rot.textContent = W[wi]; rot.classList.remove('l-out'); }, 300); }, 2400);
      cleanups.push(() => clearInterval(t));
    }
    const mk = el.querySelector('.l-mock');
    if (mk && window.matchMedia('(hover:hover)').matches) {
      mk.onmousemove = (e) => { const r = mk.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; mk.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`; };
      mk.onmouseleave = () => { mk.style.transform = ''; };
    }
    el.querySelectorAll('.l-f').forEach((c) => { c.onmousemove = (e) => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }; });
    return () => cleanups.forEach((f) => f());
  }, []);

  return (
    <div id="land" ref={root}>
<div className="l-prog"></div>
<nav><div className="l-w"><a className="l-logo" href="#l-top">Nex<b>Bridge</b></a>
<div className="l-links"><a href="#l-features">Features</a><a href="#l-how">How it works</a><a href="#l-ai">AI tools</a><a href="#l-mock">Mock interviews</a><a href="#l-faq">FAQ</a></div>
<div className="l-nb"><a className="l-btn l-g" href="#" onClick={go('login')}>Login</a><a className="l-btn l-p" href="#" onClick={go('student')}>Get started</a></div></div></nav>

<header className="l-hero" id="l-top"><div className="l-blob l-b1"></div><div className="l-blob l-b2"></div><div className="l-blob l-b3"></div>
<div className="l-w l-hg">
 <div>
  <span className="l-pill"><i></i> Student–Alumni Networking Platform</span>
  <h1>Bridge the gap between campus and your <span className="l-gt" id="lrot">career</span>.</h1>
  <p className="l-lead">Find alumni mentors, discover jobs and internships, let AI match your resume, and practise mock interviews, all in one place.</p>
  <div className="l-cta"><a className="l-btn l-p" href="#" onClick={go('student')}>Join as a Student →</a><a className="l-btn l-g" href="#" onClick={go('alumni')}>Join as Alumni</a></div>
  <div className="l-who"><span>Free to join</span><span>AI resume match</span><span>Live mock interviews</span></div>
 </div>
 <div className="l-mock" aria-hidden="true">
  <div className="l-c l-c1"><div className="l-row l-sp"><div className="l-row"><div className="l-av">PR</div><div><b>Priya Raman</b><div className="l-sm">Software Engineer · Zoho</div></div></div><span className="l-tg">Mentor</span></div><span className="l-tg">React</span><span className="l-tg">Node.js</span><span className="l-tg">System Design</span></div>
  <div className="l-c l-c2"><div className="l-row l-sp"><b>Frontend Intern</b><b style={{color:'var(--ok)'}}>92%</b></div><div className="l-sm">Resume match · Zoho</div><div className="l-bar"><i style={{width:'92%'}}></i></div><span className="l-tg">Missing: Git</span></div>
  <div className="l-c l-c3"><b>Application status</b><div className="l-dots"><div className="l-on"><i></i>Applied</div><div className="l-on"><i></i>Review</div><div className="l-on"><i></i>Shortlist</div><div><i></i>Interview</div><div><i></i>Offer</div></div></div>
 </div>
</div></header>

<div className="l-mqw" aria-hidden="true"><div className="l-mt">
<span>💻 Software Engineer</span><span>📊 Data Scientist</span><span>🧭 Product Manager</span><span>🎨 UI/UX Designer</span><span>☁️ Cloud Engineer</span><span>🤖 ML Engineer</span><span>🔐 Security Analyst</span><span>📱 App Developer</span>
<span>💻 Software Engineer</span><span>📊 Data Scientist</span><span>🧭 Product Manager</span><span>🎨 UI/UX Designer</span><span>☁️ Cloud Engineer</span><span>🤖 ML Engineer</span><span>🔐 Security Analyst</span><span>📱 App Developer</span>
</div></div>

<section><div className="l-w"><div className="l-two">
 <div className="l-role l-r1 l-rv"><h3>🎓 For Students</h3><p>Everything you need to get career-ready.</p><ul><li>Find and request alumni mentors</li><li>Upload resume, get AI job matches</li><li>Track every application</li><li>Practise with mock interviews</li></ul></div>
 <div className="l-role l-r2 l-rv"><h3>💼 For Alumni</h3><p>Give back and shape the next generation.</p><ul><li>Mentor students from your college</li><li>Post jobs and internships</li><li>Update applicant status in one click</li><li>Conduct mock interviews and share feedback</li></ul></div>
</div></div></section>

<section id="l-features" style={{paddingTop:'20px'}}><div className="l-w">
 <div className="l-hd l-rv"><small>FEATURES</small><h2>Everything you need, in one place</h2><p>From the first mentor chat to the final offer, NexBridge walks with you.</p></div>
 <div className="l-bento">
  <div className="l-f l-big l-rv"><div className="l-ic">✨</div><h3>AI Resume Match</h3><p>Upload your resume and see match scores, skill gaps and what to learn next.</p>
   <div style={{marginTop:'22px'}}><div className="l-row l-sp"><span style={{fontSize:'14px',fontWeight:'600'}}>Frontend Intern</span><b style={{color:'var(--ok)'}}>92%</b></div><div className="l-bar"><i style={{width:'92%'}}></i></div><div className="l-row l-sp" style={{marginTop:'14px'}}><span style={{fontSize:'14px',fontWeight:'600'}}>Data Analyst</span><b style={{color:'#d97706'}}>61%</b></div><div className="l-bar"><i style={{width:'61%'}}></i></div><div className="l-row l-sp" style={{marginTop:'14px'}}><span style={{fontSize:'14px',fontWeight:'600'}}>Cloud Intern</span><b style={{color:'#dc2626'}}>34%</b></div><div className="l-bar"><i style={{width:'34%'}}></i></div></div></div>
  <div className="l-f l-rv"><div className="l-ic">🔎</div><h3>Alumni Directory</h3><p>Search by name, company, role and year.</p></div>
  <div className="l-f l-rv"><div className="l-ic">🤝</div><h3>Mentorship</h3><p>Send a request and track its status.</p></div>
  <div className="l-f l-rv"><div className="l-ic">🚀</div><h3>Jobs & Internships</h3><p>Opportunities shared by alumni.</p></div>
  <div className="l-f l-rv"><div className="l-ic">📊</div><h3>Application Tracking</h3><p>Applied to Offer, always visible.</p></div>
  <div className="l-f l-wide l-rv"><div className="l-ic">🎤</div><h3>Mock Interviews</h3><p>Alumni schedule a slot, you interview inside the platform, then get detailed feedback.</p><div style={{marginTop:'14px'}}><span className="l-tg">Request</span><span className="l-tg">Schedule</span><span className="l-tg">Live room</span><span className="l-tg">Feedback</span></div></div>
  <div className="l-f l-wide l-rv"><div className="l-ic">👤</div><h3>Rich Profiles & Notifications</h3><p>LinkedIn-style profiles with photo, cover, experience, education and projects, plus smart notifications.</p><div style={{marginTop:'14px'}}><span className="l-tg">Photo & cover</span><span className="l-tg">Experience</span><span className="l-tg">Skills</span><span className="l-tg">Alerts</span></div></div>
 </div></div></section>

<section className="l-alt" id="l-how"><div className="l-w">
 <div className="l-hd l-rv"><small>HOW IT WORKS</small><h2>From signup to offer in 4 steps</h2></div>
 <div className="l-steps">
  <div className="l-st l-rv"><h3>Create profile</h3><p>Sign up as a student or alumni and add your skills.</p></div>
  <div className="l-st l-rv"><h3>Connect</h3><p>Find mentors and request guidance.</p></div>
  <div className="l-st l-rv"><h3>Prepare</h3><p>AI skill-gap analysis and mock interviews.</p></div>
  <div className="l-st l-rv"><h3>Apply & track</h3><p>Apply to opportunities and follow the status.</p></div>
 </div></div></section>

<section id="l-ai"><div className="l-w l-sp2">
 <div className="l-panel l-rv"><b>Resume analysis</b><div className="l-sm">Detected: React · JavaScript · CSS</div><div style={{marginTop:'14px'}}><div className="l-row l-sp"><span>Frontend Intern</span><b style={{color:'var(--ok)'}}>92%</b></div><div className="l-bar"><i style={{width:'92%'}}></i></div></div><div style={{marginTop:'12px'}}><div className="l-row l-sp"><span>Software Engineer I</span><b style={{color:'#d97706'}}>48%</b></div><div className="l-bar"><i style={{width:'48%'}}></i></div></div><div style={{marginTop:'16px'}}><span className="l-tg" style={{background:'#fee2e2',color:'#dc2626'}}>High: System Design</span><span className="l-tg" style={{background:'#fef3c7',color:'#d97706'}}>Medium: AWS</span></div><div className="l-sm" style={{marginTop:'12px'}}>📚 Learn: Design 5 classic systems (3 weeks)</div></div>
 <div className="l-rv"><span className="l-ey">AI TOOLS</span><h2>Know exactly what to learn next</h2><p>Upload your resume once. The engine reads it and tells you where you fit and what is missing.</p><ul><li>Job match score for every opportunity</li><li>Skill gap analysis with priorities</li><li>Personal learning recommendations</li></ul><a className="l-btn l-p" href="#" onClick={go('student')}>Try it now →</a></div>
</div></section>

<section className="l-alt" id="l-mock"><div className="l-w l-sp2">
 <div className="l-rv"><span className="l-ey">MOCK INTERVIEWS</span><h2>Practise with people who have been there</h2><p>Request an interview with an alumni mentor. They pick a time, you meet in the NexBridge Interview Room, and you get structured feedback afterwards.</p><ul><li>Alumni choose the date and time</li><li>Live interview room with chat and timer</li><li>Ratings, strengths and improvement tips</li></ul><a className="l-btn l-p" href="#" onClick={go('student')}>Request an interview →</a></div>
 <div className="l-panel l-rv"><div className="l-tl">
  <div className="l-it"><div className="l-n">1</div><div><b>Student requests</b><span>Choose a mentor and a topic</span></div></div>
  <div className="l-it"><div className="l-n">2</div><div><b>Alumni schedules</b><span>Accepts and sets the date and time</span></div></div>
  <div className="l-it"><div className="l-n">3</div><div><b>Interview in NexBridge</b><span>Live room with questions and notes</span></div></div>
  <div className="l-it"><div className="l-n">4</div><div><b>Feedback shared</b><span>★★★★☆ Technical · Communication · Confidence</span></div></div>
 </div></div>
</div></section>

<section id="l-faq"><div className="l-w">
 <div className="l-hd l-rv"><small>FAQ</small><h2>Questions? Answered.</h2></div>
 <div className="l-faq l-rv">
  <details><summary>Who can join NexBridge?</summary><p>Current students and alumni of the college. Choose your role while registering.</p></details>
  <details><summary>Is it free?</summary><p>Yes. Connecting with mentors, browsing opportunities and mock interviews are part of the platform.</p></details>
  <details><summary>How does the AI resume match work?</summary><p>You upload your resume, and the engine compares your skills with open opportunities, then shows match scores, skill gaps and learning suggestions.</p></details>
  <details><summary>Where do mock interviews happen?</summary><p>Inside NexBridge. No external links needed. Alumni set the time and both of you join the interview room.</p></details>
 </div></div></section>

<div className="l-w"><div className="l-band l-rv"><h2>Ready to cross the bridge?</h2><p>Join NexBridge and start building your career network today.</p><a className="l-btn" href="#" onClick={go('student')}>Get started free →</a></div></div>
<footer><div className="l-w"><a className="l-logo" href="#l-top">Nex<b>Bridge</b></a><span>© 2026 NexBridge · Student–Alumni Networking and Career Guidance Platform</span></div></footer>
    </div>
  );
}
