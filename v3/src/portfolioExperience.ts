type ExperienceRole = {
  slug: string;
  section: "experience" | "on-campus-experience";
  company: string;
  role: string;
  date: string;
  location: string;
  summary: string;
  details: string[];
};

export const experienceRoles: ExperienceRole[] = [
  {
    slug: "logicwind",
    section: "experience",
    company: "Logicwind",
    role: "AI/ML Intern",
    date: "May – Dec 2024",
    location: "Surat, Gujarat, India",
    summary: "Built handwriting and road-scene models in PyTorch and reduced inference latency by 20%.",
    details: [
      "I built a tool that analyzed 30+ handwriting features for a graphology project. It tracked whether each line rose or fell across the page and recognized individual letters to examine details like the tail of a lowercase “a.” I used geometry and trigonometry to measure how far letters leaned from vertical.",
      "For a government project, I developed computer vision models to detect lanes and objects in individual frames of street footage.",
      "I built REST APIs so web apps could request predictions from the PyTorch models. I cut inference latency by 20% and improved model accuracy from 72% to 96%.",
    ],
  },
];

export function experiencePath(slug: string) {
  return `/experience/${slug}`;
}
