import Link from "next/link";
import { portfolioProjects } from "@/portfolioProjects";
import { AmazonMapLink, RoleHint } from "./AmazonMapLink";
import { HomeIndex, Masthead } from "./Masthead";

type Entry = {
  name: string;
  detail?: string;
  meta?: string;
  href?: string;
  child?: boolean;
  fresh?: boolean;
};

const groups: { label: string; entries: Entry[] }[] = [
  {
    label: "Work",
    entries: [
      { name: "Amazon", detail: "Design Technologist Intern, Alexa", meta: "2026", href: "/amazon" },
      { name: "Logicwind", detail: "AI/ML Intern", meta: "2024", href: "/logicwind" },
      { name: "GWU", detail: "Graduate Teaching Assistant II", meta: "2026 – Present" },
      { name: "Cloud Computing", detail: "AWS labs", child: true },
      { name: "Database Systems II", detail: "SQL labs", child: true },
    ],
  },
  {
    label: "Software",
    entries: portfolioProjects.map(({ id, indexLabel, summary, month }) => ({
      name: indexLabel,
      detail: summary,
      meta: month,
      href: "/" + id,
      fresh: id === "gemini-lite",
    })),
  },
  {
    label: "Education",
    entries: [
      { name: "George Washington University", detail: "MS, Computer Science", meta: "2025 – 2027", href: "https://www.cs.seas.gwu.edu/" },
      { name: "Parul University", detail: "BTech, Computer Science", meta: "2020 – 2024", href: "https://paruluniversity.ac.in/" },
    ],
  },
  {
    label: "Elsewhere",
    entries: [
      { name: "GitHub", detail: "@jaiminjariwala", href: "https://github.com/jaiminjariwala" },
      { name: "LinkedIn", detail: "Jaimin Jariwala", href: "https://www.linkedin.com/in/jaiminjariwala/" },
      { name: "Email", detail: "jaiminjariwala5@icloud.com", href: "mailto:jaiminjariwala5@icloud.com" },
      { name: "Résumé", detail: "PDF", href: "/JAIMIN_RESUME.pdf" },
      { name: "Travel", detail: "my photo albums", href: "/travel" },
      { name: "Previous portfolio (v2)", href: "https://jaiminjariwala-v2.vercel.app/" },
    ],
  },
];

function NewNote() {
  return (
    <svg className="note" viewBox="0 0 30 14" role="img" aria-label="New">
      <path d="M1 11Q4 5 5 2Q5 8 7 11L12 1M11 9C17 8 17 5 14 6C10 8 9 15 18 9M18 6L18 11L22 7Q21 15 28 5" fill="none" stroke="currentColor" strokeWidth=".85" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EntryLink({ name, detail, href, fresh }: Entry) {
  if (href === "/amazon") {
    return (
      <span className="workLinks">
        <AmazonMapLink>{name}</AmazonMapLink>
        <span className="comma detail">, </span>
        <Link href={href} className="detail">{detail}<RoleHint /></Link>
      </span>
    );
  }
  const label = (
    <>
      {name}
      {detail && <span className="detail"><span className="comma">, </span>{detail}</span>}
      {fresh && <NewNote />}
    </>
  );
  return href ? <Link href={href} prefetch={false}>{label}</Link> : <span className="entryLabel">{label}</span>;
}

export default function Home() {
  return (
    <HomeIndex>
      <Masthead />
      {groups.map(({ label, entries }) => (
        <section key={label} id={label.toLowerCase()}>
          <h2>{label}</h2>
          <ul>
            {entries.map(entry => (
              <li key={entry.name} className={entry.child ? "child" : undefined}>
                <EntryLink {...entry} />
                {entry.meta && <span className="meta">{entry.meta}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </HomeIndex>
  );
}
