// SAMPLE DATA ONLY (development). Replace each export with real API data via services/api.js.
export const ALUMNI = [
  { id: 1, n: 'Priya Raman', c: 'Zoho', r: 'Software Engineer', y: 2018, s: ['React', 'Node.js', 'System Design'] },
  { id: 2, n: 'Arun Kumar', c: 'Google', r: 'Data Scientist', y: 2016, s: ['Python', 'ML', 'SQL'] },
  { id: 3, n: 'Divya Lakshmi', c: 'TCS', r: 'Product Manager', y: 2017, s: ['Strategy', 'Agile', 'UX'] },
  { id: 4, n: 'Karthik Selvam', c: 'Amazon', r: 'Software Engineer', y: 2019, s: ['Java', 'AWS', 'DSA'] },
  { id: 5, n: 'Meena Sundar', c: 'Zoho', r: 'UI/UX Designer', y: 2020, s: ['Figma', 'Research', 'CSS'] },
  { id: 6, n: 'Vignesh Babu', c: 'Microsoft', r: 'Cloud Engineer', y: 2015, s: ['Azure', 'DevOps', 'Go'] },
];
export const JOBS0 = [
  { id: 1, t: 'internship', ti: 'Frontend Intern', c: 'Zoho', l: 'Chennai', e: 'Final year, CGPA 7+', by: 1, skills: ['React', 'JavaScript', 'CSS', 'Git'] },
  { id: 2, t: 'job', ti: 'Associate Data Analyst', c: 'Google', l: 'Bengaluru', e: '0-1 yrs, SQL + Python', by: 2, skills: ['Python', 'SQL', 'Machine Learning'] },
  { id: 3, t: 'job', ti: 'Software Engineer I', c: 'Amazon', l: 'Hyderabad', e: '2025/2026 batch', by: 4, skills: ['Java', 'DSA', 'AWS', 'System Design'] },
  { id: 4, t: 'internship', ti: 'UX Design Intern', c: 'Zoho', l: 'Remote', e: 'Portfolio required', by: 5, skills: ['Figma', 'CSS', 'UX Research'] },
  { id: 5, t: 'internship', ti: 'Cloud Intern', c: 'Microsoft', l: 'Pune', e: 'Pre-final year', by: 6, skills: ['Azure', 'Docker', 'Git'] },
];
export const INBOX0 = [
  { id: 1, n: 'Ravi Shankar', d: 'CSE, 2026', m: 'Need guidance on cracking product company interviews.', st: 'pending' },
  { id: 2, n: 'Sneha Iyer', d: 'IT, 2027', m: 'Looking for a mentor in web development.', st: 'pending' },
];
export const NOTES0 = [
  { id: 1, x: 'Welcome to NexBridge! Complete your profile to get started.', r: false, t: Date.now() - 5 * 3600e3 },
  { id: 2, x: 'New internship posted by Zoho.', r: false, t: Date.now() - 10 * 3600e3 },
];
export const STAGES = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Offer', 'Rejected'];
export const TOPICS = ['Data Structures & Algorithms', 'System Design', 'HR / Behavioural', 'Frontend / Web', 'Data Science & ML', 'Resume Review'];
export const FBL = ['Technical knowledge', 'Problem solving', 'Communication', 'Confidence'];
export const QS = {
  default: ['Tell me about yourself.', 'Walk me through a project you are proud of.', 'Where do you see yourself in 3 years?'],
  'Data Structures & Algorithms': ['Reverse a linked list and explain the complexity.', 'Find two numbers in an array that add up to a target.', 'Compare BFS and DFS with use cases.'],
  'System Design': ['Design a URL shortener.', 'How would you scale a chat application?', 'SQL vs NoSQL: how do you choose?'],
  'HR / Behavioural': ['Describe a conflict in a team and how you handled it.', 'What is your biggest weakness?', 'Why should we hire you?'],
  'Frontend / Web': ['Explain the virtual DOM.', 'How do you optimise page load time?', 'Explain closures with an example.'],
  'Data Science & ML': ['Explain bias vs variance.', 'How do you handle missing data?', 'Precision vs recall: when does each matter?'],
  'Resume Review': ['Which project on your resume is strongest and why?', 'How did you measure the impact of your work?', 'What would you remove from this resume?'],
};
