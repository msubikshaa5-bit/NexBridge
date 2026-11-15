import { DEMO, request } from './api.js';

// PROPOSED endpoint (does not exist yet): POST /api/ai/resume-analysis  { text, jobs }
// -> { skills, summary, matches:[{id,score,reason,missing}], gaps:[{skill,priority,why}], learning:[{skill,resource,type,duration}] }
const BANK = ['React', 'Node.js', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Python', 'Java', 'SQL', 'MongoDB', 'Git', 'Docker', 'AWS', 'Azure', 'Machine Learning', 'Figma', 'System Design', 'DSA', 'Communication', 'Agile', 'Go', 'UX Research'];
const ALIAS = { DSA: ['data structures', 'algorithms'], 'Machine Learning': ['machine learning', 'ml'], JavaScript: ['javascript', 'js'], 'UX Research': ['user research', 'ux research'], 'Node.js': ['node.js', 'nodejs', 'node'] };
const LEARN = {
  React: 'Build a job-tracker app with React hooks and routing',
  JavaScript: 'JavaScript algorithms and data structures (freeCodeCamp)',
  SQL: 'SQL for data analysis: 30 practice queries',
  Python: 'Python for everybody (Coursera)',
  Docker: 'Containerise a Node.js app with Docker',
  AWS: 'AWS Cloud Practitioner learning path',
  Azure: 'Microsoft Learn: Azure Fundamentals (AZ-900)',
  Figma: 'Redesign an existing app screen in Figma',
  DSA: 'Solve 50 curated DSA problems (arrays, trees, graphs)',
  'System Design': 'Design 5 classic systems: URL shortener, chat, feed',
  Git: 'Git and GitHub workflow: branches, PRs, rebasing',
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const has = (t, s) => (ALIAS[s] || [s.toLowerCase()]).some((a) => new RegExp(`(^|[^a-z])${esc(a)}([^a-z]|$)`).test(t));

function localAnalyze(text, jobs) {
  const t = text.toLowerCase();
  const skills = BANK.filter((s) => has(t, s));
  const matches = jobs.map((j) => {
    const need = j.skills || [];
    const have = need.filter((s) => skills.includes(s));
    return { id: j.id, score: need.length ? Math.round((have.length / need.length) * 100) : 0, missing: need.filter((s) => !skills.includes(s)), reason: `${have.length} of ${need.length} required skills found${have.length ? ': ' + have.join(', ') : ''}.` };
  }).sort((a, b) => b.score - a.score);
  const freq = {};
  matches.slice(0, 5).forEach((m) => m.missing.forEach((s) => (freq[s] = (freq[s] || 0) + 1)));
  const gaps = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([skill, c]) => ({ skill, priority: c >= 3 ? 'High' : c === 2 ? 'Medium' : 'Low', why: `Required by ${c} open ${c > 1 ? 'roles' : 'role'} you matched with.` }));
  const learning = gaps.map((g, i) => ({ skill: g.skill, type: ['Course', 'Project', 'Practice'][i % 3], resource: LEARN[g.skill] || `${g.skill} fundamentals track (freeCodeCamp or Coursera)`, duration: `${2 + i} weeks` }));
  const top = jobs.find((j) => j.id === matches[0]?.id);
  return { skills, summary: `Found ${skills.length} skills in your resume. Best current match: ${top ? top.ti : 'none'}. (Demo analyzer: rule-based. Connect the AI endpoint for deeper analysis.)`, matches, gaps, learning };
}

export async function analyzeResume(text, jobs) {
  if (DEMO) { await new Promise((r) => setTimeout(r, 900)); return localAnalyze(text, jobs); }
  return request('/api/ai/resume-analysis', { method: 'POST', body: { text, jobs } });
}
