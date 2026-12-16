import Image from "next/image";
import { getCloudinaryUrl } from "@/galleryData";
import Link from "next/link";
import { notFound } from "next/navigation";
import { portfolioProjects } from "@/portfolioProjects";
import { experienceRoles } from "@/portfolioExperience";
import { RaftArticle } from "./RaftArticle";
import { LibraryArticle } from "./LibraryArticle";
import Travel from "@/travel/Travel";
import { HomeViewArticle } from "./HomeViewArticle";
import { ProjectGallery } from "./ProjectGallery";
import { ProjectHome } from "./ProjectHome";
import { GeminiArticle, GeminiTitle } from "./GeminiArticle";

type Props = { params: Promise<{ slug: string }> };

const articles = [
  ...portfolioProjects.map(project => ({ slug: project.id, title: project.title, date: project.date, project })),
  ...experienceRoles.map(role => ({ slug: role.slug, title: role.company, date: role.date, role })),
  { slug: "travel", title: "Travel", date: null },
];

export const dynamicParams = false;
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: articles.find(item => item.slug === slug)?.title };
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const article = articles.find(item => item.slug === slug);
  if (!article) notFound();
  const useProjectLayout = "project" in article || slug === "travel";

  return (
    <main id="top" className={useProjectLayout ? "article project" : "article"}>
      {useProjectLayout ? <ProjectHome /> : <Link href="/" className="home"><span className="inkLine">Jaimin Jariwala</span></Link>}
      <article>
        <header className="title">
          <h1>{slug === "gemini-lite" ? <GeminiTitle /> : article.title}</h1>
          {article.date && <span className="meta">{article.date}</span>}
        </header>
        {"project" in article && slug === "component-library" ? (
          <LibraryArticle project={article.project} />
        ) : "project" in article && slug === "gemini-lite" ? (
          <GeminiArticle project={article.project} />
        ) : "project" in article && slug === "sharded-raft-kv" ? (
          <RaftArticle project={article.project} />
        ) : "project" in article && slug === "apple-homeview-simulator" ? (
          <HomeViewArticle project={article.project} />
        ) : "project" in article ? (
          <>
            <p>{article.project.description}</p>
            <ProjectGallery project={article.project}>
              <p>{article.project.detail}</p>
              <nav className="links" aria-label="Project links">
                {article.project.links.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
              </nav>
            </ProjectGallery>
          </>
        ) : "role" in article ? (
          <>
            <p>{article.role.role}<br />
              <span className="detail">{article.role.location}</span>
            </p>
            {slug === "logicwind" && (
              <Image className="officePhoto" alt="Logicwind office in Surat"
                src={getCloudinaryUrl("logicwind_company_experience_image_erwixu", 1100)}
                width={1100} height={1100} unoptimized priority />
            )}
            {article.role.details.map((text) => (
              <section key={text}>
                <p>{text}</p>
              </section>
            ))}
          </>
        ) : <Travel />}
      </article>
    </main>
  );
}
