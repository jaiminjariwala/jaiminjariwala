import { FlowDiagram } from "./FlowDiagram";
import { HeadingCurve } from "../HeadingCurve";
import { Highlight } from "../Highlight";
import Image from "next/image";
import type { PortfolioProject } from "@/portfolioProjects";
import { ArticleGuide } from "./ArticleGuide";
import { MermaidSource } from "./GeminiControls";
import { ProjectGallery } from "./ProjectGallery";
import styles from "./Gemini.module.css";

const versionFlow = `flowchart TD
    Owner[Component owner] --> Save[Save edits]
    Owner --> Restore[Restore a version]
    Save --> Write[Write the component]
    Write --> Trigger[Run the snapshot trigger]
    Trigger --> New[Create the next version and mark it current]
    Restore --> Check[Check version ownership]
    Check --> Skip[Restore without a snapshot]
    Skip --> Existing[Mark the selected version current]
    New --> UI[Show the current component]
    Existing --> UI`;

function Diagram({ name, alt, height }: { name: string; alt: string; height: number }) {
  const src = `/media/component-library/${name}.svg`;
  return (
    <a className={styles.workflow} href={src} target="_blank" rel="noopener"
      aria-label={`Open full-size diagram in a new tab. ${alt}`}>
      <Image src={src} width={1100} height={height} alt={alt} />
    </a>
  );
}

export function LibraryArticle({ project }: { project: PortfolioProject }) {
  const [{ href: repo }, { href: liveSite }] = project.links;
  const workspace = repo + "/blob/main/src/components/LibraryWorkspace/";
  const [showcase, demos] = project.galleries;
  const demo = (index: number, caption: string) => (
    <ProjectGallery project={{ ...project, galleries: [{ ...demos, items: [demos.items[index]], caption }] }} />
  );

  return (
    <div className={styles.story}>
      <p className={styles.lead}>Open the <a href={liveSite}>library</a> and <Highlight>the first thing you see is a working React component beside its code.</Highlight> Try it, edit it and copy the result into your project without signing in.</p>
      <nav className="links" aria-label="Project links">
        <a href={repo}>GitHub</a>
      </nav>

      <section id="why" className={styles.intro}>
        <h2 className={styles.parentHeading}><HeadingCurve />Why I built this?</h2>
        <p>I kept clicking through landing pages, docs and menus just to find the components. I wanted to start where I usually ended up, with the whole collection in view and the code already open.</p>
      </section>

      <section id="collection" className={styles.intro}>
        <h2 className={styles.parentHeading}><HeadingCurve />Ready to use, easy to change</h2>
        <p>I also wanted components that felt finished. I spent time on how a letter unfolds, how photos fan out of a folder and how a canvas responds when you drag it. You can use them as they are or change the timing and see how it feels.</p>
      </section>
      <ProjectGallery project={{ ...project, galleries: [showcase] }} />

      <section id="workspace">
        <h2>A familiar workspace</h2>
        <p>I took a cue from Codex and kept the layout predictable. The collection stays on the left, the preview in the middle and the code on the right. When you switch components, you already know where to look.</p>
        <p>I built the editor in Next.js and TypeScript, then opened the library to community contributions. Sign in to save a private draft, publish a component or fork someone else’s work. Each save gives you a version you can return to.</p>
        {demo(0, "Create a component, test the preview and publish it.")}
      </section>

      <section id="architecture">
        <span className={styles.parentHeading}><HeadingCurve />Where does the code run?</span>
        <h3>System architecture</h3>
        <p>The components I ship with the app render directly in React. Community submissions need a separate place to run. The preview compiles JSX or TSX with Babel and renders the result in a sandboxed iframe. Plain HTML takes a shorter path straight to the iframe.</p>
        <Diagram name="architecture" height={1012} alt="The library, live preview and source editor in Next.js. Built-in components render directly in React. Community JSX and TSX pass through Babel and a sandboxed iframe to reach the preview. Supabase supplies saved components." />
        <nav className={styles.sources} aria-label="Editor source">
          <a className="inkLine" href={workspace + "LibraryWorkspace.tsx"}>Workspace</a>
          <a className="inkLine" href={workspace + "CommunitySandboxPreview.tsx"}>Sandbox preview</a>
        </nav>
      </section>

      <section id="forks">
        <h2>Making a copy</h2>
        <p>A bookmark brings you back to the original. A fork gives you a draft you own. You can change how a component looks and behaves while the original stays available to everyone.</p>
        {demo(1, "Fork a component, customize the copy and bookmark the original.")}
      </section>

      <section id="versions">
        <h2>Version history</h2>
        <p>You can restore an earlier version of a component without losing later edits.</p>
        {demo(2, "Restore an earlier version or delete a version that’s no longer current.")}
      </section>

      <section id="flow">
        <span className={styles.parentHeading}><HeadingCurve />When is a new version created?</span>
        <h3>Save and restore flow</h3>
        <p>On a normal save, a PostgreSQL trigger takes a snapshot. On restore, a database function checks that the signed-in user owns the version, copies its code and metadata back to the component and skips the snapshot trigger for that operation.</p>
        <FlowDiagram name="versions" description="Saving edits creates a new version. Restoring checks ownership and makes the selected version current without creating a copy." />
        <MermaidSource mermaid={versionFlow} />
        <nav className={styles.sources} aria-label="Database source">
          <a className="inkLine" href={repo + "/blob/main/supabase/community-features.sql"}>Tables and policies</a>
          <a className="inkLine" href={repo + "/blob/main/supabase/version-history-upgrade.sql"}>Restore function</a>
        </nav>
      </section>
      <ArticleGuide sections={[
        ["top", "Component Library"], ["why", "Why I built this?"], ["collection", "The collection"],
        ["workspace", "A familiar workspace"], ["architecture", "System architecture"],
        ["forks", "Making a copy"], ["versions", "Version history"], ["flow", "Save and restore"],
      ]} />
    </div>
  );
}
