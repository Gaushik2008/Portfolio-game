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
  stats: [['9.23', 'CGPA'], ["SIH '26", 'Internal finalist'], ['10+', 'Projects'], ['20+', 'Certifications']],
  languages: ['Python', 'Java', 'C', 'JavaScript', 'HTML', 'CSS'],
  tools: ['Linux', 'MATLAB', 'GitHub', 'VS Code', 'AWS', 'Jenkins'],
  focus: ['AI', 'Agents', 'Web development', 'Software'],
  // Skills for the Skills Hall: each has a name, category, and official logo URL
  skills: [
    { name: 'Python', cat: 'Languages', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg' },
    { name: 'Java', cat: 'Languages', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg' },
    { name: 'C', cat: 'Languages', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/c/c-original.svg' },
    { name: 'JavaScript', cat: 'Languages', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg' },
    { name: 'HTML', cat: 'Languages', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg' },
    { name: 'CSS', cat: 'Languages', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg' },
    { name: 'Linux', cat: 'Tools', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/linux/linux-original.svg' },
    { name: 'MATLAB', cat: 'Tools', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/matlab/matlab-original.svg' },
    { name: 'GitHub', cat: 'Tools', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg' },
    { name: 'VS Code', cat: 'Tools', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg' },
    { name: 'AWS', cat: 'Tools', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-original-wordmark.svg' },
    { name: 'Jenkins', cat: 'Tools', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/jenkins/jenkins-original.svg' },
    { name: 'AI', cat: 'Focus', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tensorflow/tensorflow-original.svg' },
    { name: 'Agents', cat: 'Focus', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/langchain/langchain-original.svg' },
    { name: 'Web development', cat: 'Focus', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/webpack/webpack-original.svg' },
    { name: 'Software', cat: 'Focus', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg' }
  ],
  // Add as many projects as you like: a pedestal is built in the Project Hall for each one.
  // block = the block shown on the pedestal and held in your hand (any texture name from world.js, optional).
  projects: {
    urbanpulse: {
      name: 'UrbanPulse', tag: 'AI · Computer vision', url: 'https://github.com/Gaushik2008', block: 'w_yellow', stack: ['Python', 'Computer vision'],
      desc: 'A road intelligence system that turns routine bus journeys into road-condition data. A bus-mounted camera and computer vision detect and classify potholes and other anomalies, so repairs can be prioritised automatically.'
    },
    nitrogravity: {
      name: 'NitroGravity', tag: '3D · Simulation', url: 'https://github.com/Gaushik2008/nitrogravity', block: 'w_red', stack: ['3D', 'Simulation', 'NASA Space Apps'],
      desc: 'A 3D space mission design game. You assemble a rocket, launch it, then read a debrief that names the exact cause of success or failure. Built for NASA Space Apps.'
    },
    jarvis: {
      name: 'Jarvis', tag: 'Multi-agent · Web app', url: 'https://github.com/Gaushik2008', block: 'ore_diamond', stack: ['Agents', 'Web app'],
      desc: 'A multi-agent assistant where Jarvis, the orchestrator, routes each request to MILO for planning your day or LUNA for tracking your money. Everything lives in one glass-style dashboard.'
    },
    papertrade: {
      name: 'PaperTrade', tag: 'Fintech · AI agents', url: 'https://github.com/Gaushik2008/PaperTrade', block: 'w_green', stack: ['Web app', 'Agents', 'Market API'],
      desc: 'A paper-trading web app that gives you 10 lakh rupees of virtual capital to trade Indian stocks with live market data, and lets AI agents learn to trade on the same platform.'
    },
    claimback: {
      name: 'ClaimBack', tag: 'LLM · Health insurance', url: 'https://github.com/Gaushik2008/ClaimBack', block: 'w_purple', stack: ['LLM', 'NVIDIA Nemotron'],
      desc: 'An assistant that helps people appeal rejected health-insurance claims. Built for Homingo Hack Days (LLM apps track) on an NVIDIA Nemotron backend.'
    },
    portfolio: {
      name: 'This portfolio', tag: 'Design · Front end', url: 'https://github.com/Gaushik2008/Portfolio-Website', block: 'glowstone', stack: ['HTML', 'CSS', 'JavaScript'],
      desc: 'A competition-entry portfolio in plain HTML, CSS and JavaScript. It has a line-vortex hero, glass cards and scroll animations, all in a single static page with no build step.'
    }
  },
  // Hackathons hall: one framed card per entry.
  hackathons: [
    { name: 'Smart India Hackathon 2026', stage: 'Internal round', project: 'UrbanPulse', result: 'Internal finalist', note: 'Problem statement SIH26124 · Team HEXA_MINDS_6',
      desc: 'Our team built UrbanPulse: bus-mounted cameras and computer vision that detect potholes and other road anomalies, so repairs can be prioritised from routine bus journeys.' },
    { name: 'NASA Space Apps Challenge', stage: 'Global hackathon', project: 'NitroGravity', result: '', note: '3D mission design game',
      desc: 'NitroGravity lets you assemble a rocket, launch it and read a debrief that names the exact cause of success or failure.' },
    { name: 'Homingo Hack Days 2026', stage: 'Online AI hackathon on Unstop · LLM apps track', project: 'ClaimBack', result: '', note: 'NVIDIA Nemotron backend',
      desc: 'ClaimBack helps people appeal rejected health-insurance claims, built on an NVIDIA Nemotron backend.' }
  ],
  // Courses hall: a certificate frame for each entry (optional block: 'ore_gold' etc.).
  // Add as many certificates as you like: a pedestal is built in the Certificate Hall for each one (optional block: 'ore_gold' etc.).
  certs: [
    { org: 'Infosys Springboard', title: 'Python Programming', img: 'assets/certs/python.jpg' },
    { org: 'IBM', title: 'Getting Started with Artificial Intelligence', img: 'assets/certs/ibm.jpg' },
    { org: 'HackerRank', title: 'Java (Basic)', img: 'assets/certs/java.jpg' },
    { org: 'Unstop', title: 'GitHub Workflow Mastery', img: 'assets/certs/git.jpg' },
    { org: 'MathWorks', title: 'Fundamentals of Deep Learning', img: 'assets/certs/dl.jpg' },
    { org: 'MathWorks', title: 'Foundations of Machine Learning', img: 'assets/certs/ml.jpg' }
  ]
};
