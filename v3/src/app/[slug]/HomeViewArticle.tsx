import { FlowDiagram } from "./FlowDiagram";
import type { PortfolioProject } from "@/portfolioProjects";
import { HeadingCurve } from "../HeadingCurve";
import { Highlight } from "../Highlight";
import { ArticleGuide } from "./ArticleGuide";
import { MermaidSource } from "./GeminiControls";
import { ProjectGallery } from "./ProjectGallery";
import { RoomDemo } from "./RoomDemo";
import styles from "./Gemini.module.css";

const lightingFlow = `flowchart TD
    A[Tap a fixture] --> C[RoomLights]
    B[Tap a group] --> C
    C --> D[SwiftUI updates the room]
    D --> E[Bedroom 1]
    D --> F[Bedroom 2 and Bathroom 1]
    E --> G[Select one of four photos]
    F --> H[Combine active fixture masks]
    H --> I[Blend the dark and lit photos]`;

export function HomeViewArticle({ project }: { project: PortfolioProject }) {
  const repo = project.links[0].href;
  const source = repo + "/blob/main/Sources/HomeViewPreview/";
  return (
    <div className={styles.story}>
      <p className={styles.lead}>I built a SwiftUI simulator for macOS where you can <Highlight>tap a lamp in a photo of your room</Highlight> and see how it lights up the space.</p>
      <nav className="links" aria-label="Project links"><a href={repo}>GitHub</a></nav>

      <section id="why" className={styles.intro}>
        <h2 className={styles.parentHeading}><HeadingCurve />Why build a simulator?</h2>
        <p>I wanted to test a smart home dashboard on a display smaller than an iPad. Xcode didn’t have a HomeView simulator, so I built a preview window with the display’s shape and size. I could edit a SwiftUI view, run it on my Mac and check whether the labels were readable and the controls were easy to tap.</p>
      </section>

      <section id="dashboard" className={styles.intro}>
        <h2 className={styles.parentHeading}><HeadingCurve />One tap or a longer press?</h2>
        <p>Most of the time, I just want to switch off the lights as I leave a room. A tap on the room tile does that. Holding it for a second opens the room so I can leave the desk lamp on and switch off the ceiling light.</p>
        <ProjectGallery project={project} />
      </section>

      <section id="room">
        <h2>Finding the right light</h2>
        <p>“Bedroom light” could mean the lamp on the desk or the one hanging over the bed. In a photo, you can point straight to the one you mean.</p>
        <p>Try tapping either light below. The controls along the bottom work too.</p>
        <RoomDemo />
      </section>

      <section id="architecture">
        <span className={styles.parentHeading}><HeadingCurve />What happens when you tap a light?</span>
        <h3>System architecture</h3>
        <p>Each room keeps a list of lights in a Swift object called <code>RoomLights</code>. Each light is either on or off. Tapping a fixture changes one entry. Tapping a group changes several. SwiftUI reads the same list to update the controls and the room photo.</p>
        <FlowDiagram name="lighting" description="Fixture and group controls update RoomLights. Bedroom 1 selects a photo. Bedroom 2 and Bathroom 1 combine masks to blend two photos." />
        <MermaidSource mermaid={lightingFlow} />
        <nav className={styles.sources} aria-label="Lighting source">
          <a className="inkLine" href={source + "WidgetCanvas.swift"}>Dashboard</a>
          <a className="inkLine" href={source + "RoomPrototype.swift"}>Room state</a>
          <a className="inkLine" href={source + "PhotoRoom.swift"}>Image blending</a>
        </nav>
      </section>

      <section id="lighting">
        <h2>Four lights, sixteen combinations</h2>
        <p>The first bedroom has two lights, so four photos cover every combination. With four lights in the second bedroom, I’d need sixteen photos. Adding one more light would double that to thirty-two.</p>
        <p>For the second bedroom and the bathroom, I used two photos per room. One shows all the lights off and the other shows them on. Each fixture has a mask that describes where its light falls. Core Image blends the two photos using the masks for the lights you’ve switched on.</p>
      </section>

      <section id="setup">
        <span className={styles.parentHeading}><HeadingCurve />What about your own room?</span>
        <h3>Adding a room</h3>
        <p>On the Mac, you can add a room tile and import a photo. I connected SwiftUI to a local Python process that detects fixtures and prepares the lighting layers. This step requires Apple silicon, macOS 26 or later and Python 3.13.</p>
        <p>I also built an iPhone companion for taking a photo and marking fixtures by hand. The two apps currently save rooms separately. Both simulate the lights, so you can try them without connecting any smart bulbs.</p>
        <nav className={styles.sources} aria-label="Room setup source">
          <a className="inkLine" href={source + "RoomSetup.swift"}>Room editor</a>
          <a className="inkLine" href={source + "Resources/room_photo_pipeline.py"}>Fixture detection</a>
          <a className="inkLine" href={repo + "/tree/main/Apps/HomeViewCompanion"}>iPhone companion</a>
        </nav>
      </section>
      <section id="run">
        <h2>Run the simulator</h2>
        <p>Open <a href={repo + "/blob/main/Package.swift"}>Package.swift</a> in Xcode, select <strong>HomeViewPreview</strong> and <strong>My Mac</strong>, then press ⌘R. The built-in rooms run on macOS 15 or later with Swift 6.</p>
      </section>
      <ArticleGuide sections={[
        ["top", "HomeView Simulator"], ["why", "Why a simulator?"], ["dashboard", "Dashboard"],
        ["room", "Try the lights"], ["architecture", "System architecture"], ["lighting", "Lighting combinations"],
        ["setup", "Adding a room"], ["run", "Run the simulator"],
      ]} />
    </div>
  );
}
