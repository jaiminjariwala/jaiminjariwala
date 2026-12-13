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
      "I implemented handwritten-text analysis and built computer vision algorithms for road-lane and object detection. I also built REST APIs so the frontend could use the model results.",
      "I reduced inference latency by 20% and improved model accuracy from 72% to 96%. I worked with engineering and client teams to resolve production issues.",
    ],
  },
];

export function experiencePath(slug: string) {
  return `/experience/${slug}`;
}
