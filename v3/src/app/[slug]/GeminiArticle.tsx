import { HeadingCurve } from "../HeadingCurve";
import { DrawStroke } from "../DrawStroke";
import { Highlight } from "../Highlight";
import Image from "next/image";
import type { PortfolioProject } from "@/portfolioProjects";
import { ProjectGallery } from "./ProjectGallery";
import { ArticleGuide, MermaidSource } from "./GeminiControls";
import styles from "./Gemini.module.css";

export function GeminiTitle() {
  return <><Image src="/media/gemini-lite/heading-g.svg" alt="G" width={12} height={14} className={styles.initial} />emini Lite</>;
}

function WeatherFrog() {
  return (
    <span className={styles.frog}>
      <Image src="/media/gemini-lite/weather-frog.svg" width={20} height={20} alt="Gemini Lite weather frog" />
      <svg viewBox="0 0 224 224" aria-hidden="true">
        <g fill="#39cb16">
          <ellipse cx="49" cy="43" rx="31" ry="30" />
          <ellipse cx="176" cy="40" rx="31" ry="30" />
        </g>
        <path d="M28 42q21 15 42-1M155 39q21 15 42-1" fill="none" stroke="#173a10" strokeWidth="7" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function WeatherSketch() {
  return (
    <svg className={styles.sun} viewBox="0 0 90 90" fill="none" stroke="#efa312" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" aria-hidden="true">
      <g>
        <path d="M45 15l1-11M60 19l5-8M71 30l10-5M75 45l9 1M71 60l9 6M60 71l4 8M45 75l-1 11M30 71l-6 8M19 60l-9 4M15 45l-10-1M19 30l-8-6M30 19l-4-9" />
      </g>
      <path fill="#fff2ba" d="M45 22C75 21 77 67 46 68S14 23 45 22Z" />
      <path stroke="#a16207" d="M36 41v2m18-2v2m-15 7q6 8 12 0" />
    </svg>
  );
}

function DiagramSketch() {
  return (
    <DrawStroke className={styles.diagramSketch} viewBox="0 0 106 84" fill="none"
      stroke="#8760ff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" strokes={[
        { d: "M35 8q18-4 33-4l3 22-33 3L35 8Z", start: 0, length: 300 },
        { d: "M46 14l1 2M58 13v2M50 20q4 3 7-1", start: 290, length: 140 },
        { d: "M53 29l1 13", start: 410, length: 90 },
        { d: "M54 42L21 44l-1 10", start: 500, length: 180 },
        { d: "M54 42L86 40l1 10", start: 500, length: 180 },
        { d: "M16 49l4 6 5-6", start: 680, length: 80 },
        { d: "M82 46l5 5 5-6", start: 680, length: 80 },
        { d: "M4 61l34-3 2 19-34 2-2-18Z", start: 760, length: 270 },
        { d: "M13 69l13-1", start: 1030, length: 80 },
        { d: "M69 56l31-2 1 19-31 1-1-18Z", start: 875, length: 270 },
        { d: "M78 64l12-1", start: 1145, length: 80 },
      ]} />

  );
}

const sources = [
  ["Request routing", "LocalDataRequest"],
  ["Gemini client", "CloudClient"],
  ["Chart data", "StatisticsClient"],
  ["Weather data", "Weather"],
];

export function GeminiArticle({ project }: { project: PortfolioProject }) {
  const repo = project.links[0].href;
  return (
    <div className={styles.story}>
      <p className={styles.lead}><Highlight>{project.description}</Highlight></p>
      <nav className="links" aria-label="Project links">
        <a href={repo}>GitHub</a>
      </nav>

      <section id="problem" className={styles.overview}>
        <h2>Problem</h2>
        <p>When I ask Codex or Gemini a question, I often get a written explanation first. Sometimes I just want to see when the rain clears, spot a trend across countries or trace how two services connect.</p>
        <WeatherSketch />
      </section>

      <section id="action" className={styles.overview}>
        <h2>Action</h2>
        <p>{project.detail}</p>
      </section>

      <section id="solution" className={styles.overview}>
        <h2>Solution</h2>
        <p>Scroll through a live forecast to find a dry hour for a walk. Switch a chart from GDP to population to compare the same countries. Select part of a system diagram and ask Gemini to revise it. Each interaction builds on the original question.</p>
        <a href="#demos" className={styles.note}>
          <DrawStroke viewBox="0 0 57 28" aria-hidden="true" strokes={["M54 2Q43 27 3 18", "M12 11l-10 7 9 8"]} />
          <span>
            <span className="inkLine">See all three</span>
            <svg className={styles.downArrow} viewBox="0 0 14 16" aria-hidden="true">
              <path d="M6 1.5Q7.5 7 7 14M2 9Q5 11.5 7 14Q9 11 12 8.5" />
            </svg>
          </span>
        </a>
      </section>

      <section id="goals" className={styles.overview}>
        <h2>Future Goals</h2>
        <p>I want to add interactive maps, timelines and simulations, then connect them so a change in one view updates the others. Pick a hiking route and see the forecast along the trail at each hour. Move a departure time and see which stretches you’d walk in the rain. In a system diagram, change the number of workers and watch how a simulated queue responds.</p>
      </section>

      <section id="standards">
        <h2>My standards for interface design and user experience</h2>
        <p>I hold generated interfaces to the same high standards as screens I design by hand. Labels should stay legible, controls should respond immediately, and motion should help people follow what changed.</p>
        <p>I also want people to know when they can trust an answer. Charts should cite their sources, simulations should explain their assumptions, and missing or outdated data should be easy to spot.</p>
        <p className={styles.rule}>
          <Highlight>When a sentence is clearer, use a sentence.</Highlight>
          <span className={styles.note}>
            <DrawStroke viewBox="0 0 14 48" aria-hidden="true" strokes={["M1 2l10 2-2 40-8 2"]} />
            <span>My rule of thumb</span>
          </span>
        </p>
        <p className={styles.download}>
          <a href={repo + "/releases/tag/v0.1.0"}>Download Gemini Lite v0.1.0 and read the installation guide</a>
          <span>Apple silicon · macOS 14 or later</span>
        </p>
      </section>

      <section id="demos">
        <h2>See it in action</h2>
        <p>Click a preview to watch the full recording.</p>
        <ProjectGallery project={project} />
      </section>

      <section id="why">
        <h2>Why I’m building Gemini Lite</h2>
        <p><a href="https://www.eraser.io/">Eraser</a> inspired me to start with the diagram. I wanted that same freedom to explore an idea in other contexts, too. When I compare countries, I want to switch from GDP to population on the same chart. When I’m planning a walk, I want to slide through the forecast and see when the rain clears. A little color, a clean layout and a weather frog make that exploration more fun. <WeatherFrog /></p>
        <p>I also wanted room to experiment without another subscription. <a href="https://www.eraser.io/pricing">Eraser’s free plan</a> includes 3 files and 3 AI credits. Gemini Lite is free to use with your own API key. <a href="https://ai.google.dev/gemini-api/docs/pricing">Google’s Gemini API limits and charges</a> still apply.</p>
      </section>

      <section id="how">
        <h2>How it works</h2>
        <p>The Swift app decides where each question goes. For example, “Weather in Tokyo” can go straight to Open-Meteo. “Design a ride-sharing app” goes to Gemini, which returns a graph the app can validate and open in Excalidraw. A plain text answer stays in chat.</p>
        <p>On macOS 26 or later, click the microphone to dictate a prompt on your Mac. You can edit the text before sending it.</p>
      </section>

      <section id="architecture">
        <span className={styles.parentHeading} aria-hidden="true"><HeadingCurve />How it works</span>
        <h3>System architecture</h3>
        <p>This architecture shows what I built and what each component looks like.</p>
        <DiagramSketch />
        <div className={styles.annotated}>
          <a className={styles.workflow} href="/media/gemini-lite/workflow.svg" target="_blank" rel="noopener" aria-label="Open the full-size system architecture diagram">
            <Image src="/media/gemini-lite/workflow.svg" width={1280} height={2206} alt="Gemini Lite workflow from prompt to data sources, interactive views and canvas edits" />
          </a>
          <span className={styles.note}>
            <DrawStroke viewBox="0 0 174 86" aria-hidden="true" duration={540}
              strokes={["M54 13C-1 4-18 74 37 77S98 11 51 12", "M80 49Q118 57 172 33"]} />
            Edit just this part
          </span>
        </div>
      </section>

      <section id="flow">
        <span className={styles.parentHeading} aria-hidden="true"><HeadingCurve />How it works</span>
        <h3>Request flow</h3>
        <p>This shows how information travels through the application.</p>
        <a className={styles.workflow} href="/media/gemini-lite/request-flow.svg" target="_blank" rel="noopener" aria-label="Open the full-size request flow diagram">
          <Image src="/media/gemini-lite/request-flow.svg" width={1100} height={1372} alt="SwiftUI sends prompts through WorkspaceStore to the local parser or Gemini API. Forecasts, charts, replies, and editable diagrams are saved in the workspace." />
        </a>
        <MermaidSource />
        <nav className={styles.sources} aria-label="Gemini Lite source files">
          {sources.map(([name, file]) => <a className="inkLine" key={file} href={repo + "/blob/main/Sources/GeminiLiteCore/" + file + ".swift"}>{name}</a>)}
        </nav>
      </section>

      <section id="credits" className={styles.credits}>
        <h2>Credits &amp; inspiration</h2>
        <ol>
          <li><a href="https://gemini.google.com/">Google Gemini</a> inspired the project and powers the conversation.</li>
          <li><a href="https://www.eraser.io/">Eraser</a> inspired the architecture diagrams. <a href="https://excalidraw.com/">Excalidraw</a> powers the editable canvas.</li>
          <li><a href="https://oddfellows.tv/work/weatherfroggy">Oddfellows’ Weather Froggy</a> inspired the illustrated weather scenes.</li>
          <li><a href="https://openai.com/index/gpt-6-for-everyone/">OpenAI’s GPT-6 and Intelligent UI</a> inspired the interactive charts.</li>
        </ol>
        <p>Forecasts come from <a href="https://open-meteo.com/">Open-Meteo</a>. Country comparisons use <a href="https://data.worldbank.org/">World Bank Open Data</a> for supported indicators.</p>
      </section>
      <ArticleGuide />
    </div>
  );
}
