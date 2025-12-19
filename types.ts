export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  link: string;
  description: string;
}

export interface ResumeData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    linkedin: string;
    jobTitle: string;
  };
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[]; // Stored as comma separated string in UI, parsed for display
  projects: Project[];
}

export type Section = 'personal' | 'summary' | 'experience' | 'education' | 'skills' | 'projects';

export const INITIAL_RESUME: ResumeData = {
  personalInfo: {
    fullName: "Alex Taylor",
    email: "alex.taylor@example.com",
    phone: "(555) 123-4567",
    location: "San Francisco, CA",
    website: "alextaylor.dev",
    linkedin: "linkedin.com/in/alextaylor",
    jobTitle: "Senior Product Designer",
  },
  summary: "Creative and detail-oriented Product Designer with over 6 years of experience in building user-centric digital products. Proven track record of improving user engagement and streamlining workflows. Adept at collaborating with cross-functional teams to deliver high-quality solutions on time.",
  experience: [
    {
      id: '1',
      role: "Senior UX Designer",
      company: "TechFlow Solutions",
      location: "San Francisco, CA",
      startDate: "2021-03",
      endDate: "",
      current: true,
      description: "Led the redesign of the core SaaS platform, resulting in a 25% increase in user retention. Conducted user research and usability testing to inform design decisions. Mentored junior designers and established a comprehensive design system."
    },
    {
      id: '2',
      role: "UI Designer",
      company: "Creative Pulse Agency",
      location: "Austin, TX",
      startDate: "2018-06",
      endDate: "2021-02",
      current: false,
      description: "Collaborated with clients to define visual direction and brand identity for various web and mobile applications. Delivered pixel-perfect mockups and prototypes using Figma and Adobe XD. Increased client satisfaction scores by 15% through rapid prototyping iterations."
    }
  ],
  education: [
    {
      id: '1',
      degree: "Bachelor of Fine Arts in Interaction Design",
      school: "California College of the Arts",
      location: "San Francisco, CA",
      startDate: "2014-09",
      endDate: "2018-05",
      current: false,
      description: "Graduated with Honors. Focus on human-computer interaction and visual design principles."
    }
  ],
  skills: ["Figma", "Sketch", "Adobe Creative Suite", "Prototyping", "User Research", "HTML/CSS", "Agile Methodology", "Design Systems"],
  projects: [
    {
      id: '1',
      name: "EcoTrack Mobile App",
      link: "github.com/alex/ecotrack",
      description: "Designed and prototyped a mobile application helping users track their carbon footprint. Featured in 'Best Design 2023' blog."
    }
  ]
};