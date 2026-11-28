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
    sem: 'Passed 1st semester with distinction',
    edu: 'B.E. Computer Science & Engineering, S.A Engineering College (2029)',
    email: 'gaushikkumarganesan@gmail.com',
    github: 'https://github.com/Gaushik2008/',
    linkedin: 'https://www.linkedin.com/in/gaushikkumarganesan/',
    resume: 'assets/resume.pdf',
    site: 'https://gaushikkumarganesan.vercel.app/'
  },
  about: "I'm a Computer Science and Engineering student who enjoys building AI-powered tools, from computer vision systems to agent-based assistants. I work mainly in Python, Java and C, and I like shipping projects that people can actually use.",
  stats: [["SIH '26", 'Internal finalist'], ['10+', 'Projects'], ['10+', 'Courses'], ['5+', 'Hackathons']],
  languages: ['Python', 'Java', 'C', 'JavaScript', 'HTML', 'CSS'],
  tools: ['Linux', 'MATLAB', 'GitHub', 'VS Code', 'AWS', 'Jenkins'],
  focus: ['AI', 'Agents', 'Web development', 'Software'],
  // Skills for the Skills Hall: each has a name, category, and official logo URL
  skills: [
    { name: 'Python', cat: 'Languages', logo: 'assets/logos/python-original.svg' },
    { name: 'Java', cat: 'Languages', logo: 'assets/logos/java-original.svg' },
    { name: 'C', cat: 'Languages', logo: 'assets/logos/c-original.svg' },
    { name: 'JavaScript', cat: 'Languages', logo: 'assets/logos/javascript-original.svg' },
    { name: 'HTML', cat: 'Languages', logo: 'assets/logos/html5-original.svg' },
    { name: 'CSS', cat: 'Languages', logo: 'assets/logos/css3-original.svg' },
    { name: 'Linux', cat: 'Tools', logo: 'assets/logos/linux-original.svg' },
    { name: 'MATLAB', cat: 'Tools', logo: 'assets/logos/matlab-original.svg' },
    { name: 'GitHub', cat: 'Tools', logo: 'assets/logos/github-original.svg' },
    { name: 'VS Code', cat: 'Tools', logo: 'assets/logos/vscode-original.svg' },
    { name: 'AWS', cat: 'Tools', logo: 'assets/logos/amazonwebservices-original.svg' },
    { name: 'Jenkins', cat: 'Tools', logo: 'assets/logos/jenkins-original.svg' }
  ],
  // Add as many projects as you like: a pedestal is built in the Project Hall for each one.
  // block = the block shown on the pedestal and held in your hand (any texture name from world.js, optional).
  projects: {
    urbanpulse: {
      name: 'UrbanPulse', tag: 'AI · Computer vision', url: 'https://github.com/Gaushik2008', stack: ['Python', 'Computer vision'],
      desc: 'A road intelligence system that turns routine bus journeys into road-condition data. A bus-mounted camera and computer vision detect and classify potholes and other anomalies, so repairs can be prioritised automatically.'
    },
    nitrogravity: {
      name: 'NitroGravity', tag: '3D · Simulation', url: 'https://github.com/Gaushik2008/nitrogravity', stack: ['3D', 'Simulation', 'NASA Space Apps'],
      desc: 'A 3D space mission design game. You assemble a rocket, launch it, then read a debrief that names the exact cause of success or failure. Built for NASA Space Apps.'
    },
    jarvis: {
      name: 'Jarvis', tag: 'Multi-agent · Web app', url: 'https://github.com/Gaushik2008', stack: ['Agents', 'Web app'],
      desc: 'A multi-agent assistant where Jarvis, the orchestrator, routes each request to MILO for planning your day or LUNA for tracking your money. Everything lives in one glass-style dashboard.'
    },
    papertrade: {
      name: 'PaperTrade', tag: 'Fintech · AI agents', url: 'https://github.com/Gaushik2008/PaperTrade', stack: ['Web app', 'Agents', 'Market API'],
      desc: 'A paper-trading web app that gives you 10 lakh rupees of virtual capital to trade Indian stocks with live market data, and lets AI agents learn to trade on the same platform.'
    },
    claimback: {
      name: 'ClaimBack', tag: 'LLM · Health insurance', url: 'https://github.com/Gaushik2008/ClaimBack', stack: ['LLM', 'NVIDIA Nemotron'],
      desc: 'An assistant that helps people appeal rejected health-insurance claims. Built for Homingo Hack Days (LLM apps track) on an NVIDIA Nemotron backend.'
    },
    desktopassistant: {
      name: 'DesktopAssistant', tag: 'Voice · Desktop and Android', url: 'https://github.com/Gaushik2008/DesktopAssistant', stack: ['Electron', 'Capacitor', 'Voice'],
      desc: 'DO.IT is a voice-controlled voxel-king companion for Windows, Linux and Android. It sits on your screen, listens for the wake word and opens sites, launches apps, searches the web and plays music for you.'
    }
  },
  // Courses hall: a certificate frame for each entry. Drop a scan into assets/certs/ and list it here.
  certs: [
    { org: 'Infosys Springboard', title: 'Python Programming', img: 'assets/certs/python.jpg' },
    { org: 'IBM SkillsBuild', title: 'Getting Started with Artificial Intelligence', img: 'assets/certs/ibm.jpg' },
    { org: 'HackerRank', title: 'Java (Basic)', img: 'assets/certs/java.jpg' },
    { org: 'Unstop', title: 'GitHub Workflow Mastery', img: 'assets/certs/git.jpg' },
    { org: 'Infosys Wingspan', title: 'Introduction to Graphs & Hashed Data Structures', img: 'assets/certs/ds.jpg' },
    { org: 'Unstop · IIT Guwahati', title: 'From Tokens to Transformers: GenAI x LLM Mastery', img: 'assets/certs/tokens.jpg' }
  ],
  // Hackathons hall: a certificate frame for each entry.
  hackathons: [
    { org: 'NASA Space Apps Challenge', title: 'NASA Space Apps Challenge 2026 · Galactic Problem Solver', img: 'assets/certs/nasa.jpg' },
    { org: 'Product Space', title: 'Agentic AI Hackathon 2026', img: 'assets/certs/productspace.jpg' },
    { org: 'IIIT Allahabad', title: 'OOSC 4.0 Hackathon 2026', img: 'assets/certs/oosc.jpg' },
    { org: 'InfoTechiezz', title: 'Reverse Coding Challenge 2026', img: 'assets/certs/reverse.jpg' }
  ]
};
