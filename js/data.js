// All portfolio content lives here (taken from https://github.com/Gaushik2008/Portfolio-Website).
const DATA = {
  me: {
    name: 'Gaushik Kumar Ganesan',
    short: 'Gaushik',
    role: 'Aspiring software developer',
    tagline: 'I build intelligent systems and digital experiences where software and AI come together.',
    loc: 'Chennai, Tamil Nadu',
    cgpa: '9.23',
    badge: 'Internal SIH 2026 Finalist',
    edu: 'B.E. Computer Science & Engineering, S.A Engineering College (2029)',
    email: 'gaushikkumarganesan@gmail.com',
    github: 'https://github.com/Gaushik2008/',
    linkedin: 'https://www.linkedin.com/in/gaushikkumarganesan/',
    resume: 'assets/resume.pdf',
    site: 'https://gaushikkumarganesan.vercel.app/'
  },
  about: "I'm a Computer Science and Engineering student who enjoys building AI-powered tools, from computer vision systems to agent-based assistants. I work mainly in Python, Java and C, and I like shipping projects that people can actually use.",
  stats: [['9.23', 'CGPA'], ["SIH '26", 'Internal finalist'], ['7+', 'Projects'], ['20+', 'Certifications']],
  languages: ['Python', 'Java', 'C', 'JavaScript', 'HTML', 'CSS'],
  tools: ['Linux', 'MATLAB', 'GitHub', 'VS Code', 'AWS', 'Jenkins'],
  focus: ['AI', 'Agents', 'Web development', 'Software'],
  projects: {
    urbanpulse: {
      name: 'UrbanPulse', tag: 'AI · Computer vision', url: 'https://github.com/Gaushik2008',
      desc: 'A road intelligence system that turns routine bus journeys into road-condition data. A bus-mounted camera and computer vision detect and classify potholes and other anomalies, so repairs can be prioritised automatically.'
    },
    nitrogravity: {
      name: 'NitroGravity', tag: '3D · Simulation', url: 'https://github.com/Gaushik2008/nitrogravity',
      desc: 'A 3D space mission design game. You assemble a rocket, launch it, then read a debrief that names the exact cause of success or failure. Built for NASA Space Apps.'
    },
    jarvis: {
      name: 'Jarvis', tag: 'Multi-agent · Web app', url: 'https://github.com/Gaushik2008',
      desc: 'A multi-agent assistant where Jarvis, the orchestrator, routes each request to MILO for planning your day or LUNA for tracking your money. Everything lives in one glass-style dashboard.'
    },
    portfolio: {
      name: 'This portfolio', tag: 'Design · Front end', url: 'https://github.com/Gaushik2008/Portfolio-Website',
      desc: 'A competition-entry portfolio in plain HTML, CSS and JavaScript. It has a line-vortex hero, glass cards and scroll animations, all in a single static page with no build step.'
    }
  },
  certs: [
    { org: 'Infosys Springboard', title: 'Python Programming', img: 'assets/certs/python.jpg', pdf: 'assets/certs/python.pdf' },
    { org: 'IBM', title: 'Getting Started with Artificial Intelligence', img: 'assets/certs/ibm.jpg', pdf: 'assets/certs/ibm.pdf' },
    { org: 'HackerRank', title: 'Java (Basic)', img: 'assets/certs/java.jpg', pdf: 'assets/certs/java.pdf' },
    { org: 'Unstop', title: 'GitHub Workflow Mastery', img: 'assets/certs/git.jpg', pdf: 'assets/certs/git.pdf' }
  ]
};
