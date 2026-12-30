export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  impact: string;
  stack: string[];
  links: {
    github?: string;
    live?: string;
    demo?: string;
  };
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  details: string;
}

export interface PortfolioData {
  identity: {
    initials: string;
    brandName: string;
    fullName: string;
    watermarkName: string;
    role: string;
    location: string;
    availability: string;
    avatarUrl: string;
  };
  server: {
    slug: string;
    publicUrl: string;
    version: string;
  };
  bio: {
    headline: string;
    summary: string;
    focus: string;
    philosophy: string;
  };
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  education: EducationItem[];
  contact: {
    email?: string;
    github: string;
    linkedin: string;
    x?: string;
    website?: string;
  };
}

export const portfolioData: PortfolioData = {
  identity: {
    initials: "DR",
    brandName: "DEVRAJPUT",
    fullName: "Dev Rajput",
    watermarkName: "RAJPUT",
    role: "Software Developer | Backend Developer | AI Engineer",
    location: "Noida, Uttar Pradesh, India",
    availability: "B.Tech IT '27 · Open to Software & AI Engineering roles",
    avatarUrl: "/assets/dev-portrait.png",
  },
  server: {
    slug: "dev-rajput",
    publicUrl: "",
    version: "1.0.0",
  },
  bio: {
    headline: "Building Scalable Software & Intelligent AI Experiences.",
    summary:
      "I'm Dev Rajput, a software developer passionate about building scalable backend systems, full-stack applications, and AI-powered solutions. I enjoy solving complex problems, learning emerging technologies, and turning ideas into practical products.",
    focus: "Backend systems, REST APIs, LLM integrations (Claude & Gemini), RAG, and full-stack TypeScript/JavaScript.",
    philosophy: "Solve real-world problems with clean engineering, reliable data models, and practical AI.",
  },
  experience: [
    {
      id: "mttf-intern",
      role: "Software Development Intern",
      company: "MathTech Thinking Foundation (MTTF)",
      period: "2 Months",
      location: "India",
      summary: "Worked on KisanSaathi, an AI-powered agriculture platform.",
      highlights: [
        "Developed frontend and backend features.",
        "Built and integrated REST APIs.",
        "Integrated Anthropic Claude API.",
        "Worked with PostgreSQL and Prisma ORM.",
        "Implemented authentication and application features.",
      ],
      stack: ["Next.js", "React.js", "Node.js", "PostgreSQL", "Prisma", "Claude API"],
    },
  ],
  projects: [
    {
      id: "kisansaathi",
      name: "KisanSaathi",
      tagline: "AI-powered agriculture platform for intelligent crop recommendations and weather-based insights.",
      description:
        "An AI-powered agriculture platform designed to help farmers with intelligent crop recommendations and weather-based insights, backed by 25+ REST API endpoints, Open-Meteo weather integration, and NextAuth.js/JWT/bcrypt authentication.",
      impact: "25+ REST API endpoints with Claude API crop intelligence and live Open-Meteo weather data.",
      stack: ["Next.js", "React.js", "Node.js", "PostgreSQL", "Prisma", "Tailwind CSS", "Claude API"],
      links: {
        github: "https://github.com/iamDevRajput",
      },
    },
    {
      id: "syncspace",
      name: "SyncSpace",
      tagline: "Real-time collaboration application for seamless communication and interaction.",
      description:
        "A real-time collaboration application built with Socket.io, Express.js backend APIs, MongoDB persistence, and a responsive React.js + Tailwind CSS interface.",
      impact: "Low-latency real-time messaging and state synchronization over WebSockets.",
      stack: ["React.js", "Tailwind CSS", "Node.js", "Express.js", "Socket.io", "MongoDB"],
      links: {
        github: "https://github.com/iamDevRajput",
      },
    },
    {
      id: "voice-assistant",
      name: "Voice-Enabled Virtual Assistant",
      tagline: "AI virtual assistant for voice-based commands and spoken responses.",
      description:
        "A voice-enabled assistant built in Python to interact with users naturally through voice-based commands and intelligent responses.",
      impact: "Hands-free voice command processing and conversational interaction.",
      stack: ["Python", "AI", "Voice Processing"],
      links: {
        github: "https://github.com/iamDevRajput",
      },
    },
  ],
  skills: [
    {
      category: "Languages",
      items: ["C++", "Java", "JavaScript", "Python", "SQL"],
    },
    {
      category: "Backend",
      items: ["Node.js", "Express.js", "REST APIs"],
    },
    {
      category: "Frontend",
      items: ["React.js", "Next.js", "HTML", "CSS", "Tailwind CSS"],
    },
    {
      category: "Database & ORM",
      items: ["MySQL", "PostgreSQL", "MongoDB", "Prisma"],
    },
    {
      category: "AI",
      items: ["LLMs", "RAG", "Prompt Engineering", "Gemini API", "Claude API"],
    },
    {
      category: "Tools",
      items: ["Git", "GitHub", "Postman", "VS Code", "Antigravity"],
    },
  ],
  education: [
    {
      degree: "B.Tech — Information Technology",
      institution: "JSS Academy of Technical Education, Noida",
      period: "Graduation Year: 2027",
      details: "Focusing on software engineering, backend architecture, and AI systems.",
    },
  ],
  contact: {
    github: "https://github.com/iamDevRajput",
    linkedin: "https://www.linkedin.com/in/iamdevrajput/",
  },
};
