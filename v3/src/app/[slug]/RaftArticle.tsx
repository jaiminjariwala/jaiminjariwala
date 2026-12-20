import type { PortfolioProject } from "@/portfolioProjects";
import { HeadingCurve } from "../HeadingCurve";
import { Highlight } from "../Highlight";
import { diagrams, splitDiagram } from "../raft-layers/diagrams";
import { ArticleGuide } from "./ArticleGuide";
import { FlowDiagram } from "./FlowDiagram";
import { RaftCluster } from "./RaftCluster";
import { RaftDiagram, RaftImage } from "./RaftImage";
import { ScreenshotWalkthrough } from "./ScreenshotWalkthrough";
import { VisitorResults } from "./VisitorResults";
import dockerScreens from "./docker-steps.json";
import oracleScreens from "./oracle-steps.json";
import styles from "./Gemini.module.css";
import guide from "./RaftGuide.module.css";

function Heading({ group, children }: { group: string; children: string }) {
  return (
    <>
      <span className={styles.parentHeading} aria-hidden="true"><HeadingCurve />{group}</span>
      <h3>{children}</h3>
    </>
  );
}

function Figure({ file, width = 1280, height, alt, caption, screenshot }: {
  file: string; width?: number; height: number; alt: string; caption: string; screenshot?: boolean;
}) {
  const src = "/media/sharded-raft-kv/" + file;
  return (
    <figure className={guide.figure}>
      <a className={styles.workflow} href={src} target="_blank" rel="noopener">
        {diagrams.includes(file)
          ? <RaftDiagram file={file} width={width} height={height} alt={alt}
              priority={file === "system-architecture.svg"} parts={splitDiagram(file).parts} />
          : <RaftImage className={screenshot ? guide.screenshot : undefined}
              file={file} width={width} height={height} alt={alt} />}
      </a>
      <figcaption>
        <span>{caption}</span>
        <a className="inkLine" href={src} target="_blank" rel="noopener"
          aria-label={"Open full size · " + caption}>Open full size</a>
      </figcaption>
    </figure>
  );
}

export function RaftArticle({ project }: { project: PortfolioProject }) {
  const repo = project.links[0].href;
  const source = repo.replace("/tree/", "/blob/") + "/";
  return (
    <div className={styles.story}>
      <p className={styles.lead}>Imagine I buy headphones on Amazon. A second after I get the confirmation, the server that saved my order crashes. <Highlight>Will my order still be there if I refresh?</Highlight></p>
      <p>I built a key-value database in Go to test this. The order number could be the key and “Confirmed” the value. When I stopped the server that saved a row, I could still read it from another server.</p>
      <nav className="links" aria-label="Project links">
        <a href="https://raft.193-122-230-228.sslip.io/">Try the live demo</a>
        {/* The lessons are a standalone HTML export outside the Next router. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/raft-concepts">Explore Concepts</a>
        <a href={repo}>GitHub</a>
      </nav>

      <section id="architecture">
        <Heading group="How it works">System architecture</Heading>
        <p>I put the lessons on Netlify so anyone can try them in a browser. For the live demo, I built a separate service on Oracle Cloud that starts a database for each visitor.</p>
        <Figure file="system-architecture.svg" height={1980}
          alt="Only the live demo goes through Caddy and the session gateway. Visitor B’s controller sends Kai to Shard 1 and Maya to Shard 2. Each shard has three servers."
          caption="Inside visitor B’s database" />
        <p>I split the rows into two groups called shards. Each visitor gets one Go controller to route requests and six database servers, three for each shard.</p>
        <details className={guide.more}>
          <summary>See the six replicas in Docker</summary>
          <p>I opened one visitor’s data folder during my local test. Each shard has three server folders. The controller routes requests to them.</p>
          <Figure screenshot file="docker/04-servers.svg" width={3378} height={2036}
            alt="Docker Desktop’s Files view with shard-1 and shard-2 expanded. Each contains three server directories."
            caption="One visitor’s files in my local test" />
        </details>
      </section>

      <section id="console">
        <Heading group="How it works">What happened when I stopped the leader?</Heading>
        <p>I used Maya as the key and Seattle as the value. The controller sent my request to Shard 2, where Server 1 was in charge.</p>
        <Figure file="leader-recovery.svg" height={2320}
          alt="Server 1 led the first read. With Server 1 stopped, Server 2 returned Seattle. I restarted Server 1 and it joined as a follower."
          caption="Three moments from the same live session" />
        <p>A disconnected leader might still have an old copy. To avoid reading stale data, I make the leader check that at least one other server still recognizes it before returning a row.</p>
      </section>

      <section id="flow">
        <Heading group="How it works">Request flow</Heading>
        <p>In the lessons I use student IDs as keys. My controller hashes each ID to pick a shard, then contacts its leader over gRPC. ID 101 always goes to Shard 2, even if I change the student’s name.</p>
        <FlowDiagram name="routing" description="Caddy forwards a request to the visitor’s session. The Go controller calls the selected shard’s leader over gRPC. Only that shard needs to confirm a write." />
        <p>I built this small simulation to show why the second failure matters. Stop one server on Shard 2, then stop another. Shard 1 keeps working throughout.</p>
        <RaftCluster />
        <nav className={styles.sources} aria-label="Cluster source">
          <a className="inkLine" href={source + "sharding.go"}>Key routing</a>
          <a className="inkLine" href={source + "cluster.go"}>Raft elections</a>
          <a className="inkLine" href={source + "grpc_transport.go"}>gRPC transport</a>
        </nav>
      </section>

      <section id="writes">
        <Heading group="How it works">When do I return “saved”?</Heading>
        <p>I used Raft to get the three servers to agree. The leader records my write and sends it to both followers. Once one follower confirms it has stored the change, the leader has a majority and can commit the write.</p>
        <FlowDiagram name="writes" description="The leader logs 101 = Maya. Once a follower also records it, the leader commits the entry, applies it and returns a receipt." />
        <nav className={styles.sources} aria-label="Write source">
          <a className="inkLine" href={source + "client.go"}>Client requests</a>
          <a className="inkLine" href={source + "api/raftv1/raft.proto"}>RPC definitions</a>
        </nav>
      </section>

      <section id="recovery">
        <Heading group="How it works">Lost replies and restarts</Heading>
        <p>A write can succeed even if the reply gets lost. I gave each request an ID so a retry can return the original receipt without applying the change twice.</p>
        <p>I also save a snapshot of the rows and receipts. When a server falls behind, it can load that snapshot and replay just the changes recorded since then.</p>
        <nav className={styles.sources} aria-label="Recovery source">
          <a className="inkLine" href={source + "storage.go"}>Write-ahead log</a>
          <a className="inkLine" href={source + "snapshot.go"}>Snapshots</a>
        </nav>
      </section>

      <section id="testing">
        <Heading group="How I tested it">Replaying a failure</Heading>
        <p>I made crashes and network splits repeatable by giving each test a seed. With seed 42, Server 3 stopped at tick 280. Fifteen ticks later, Server 1 took over.</p>
        <Figure screenshot file="failure-replay.jpg" width={1189} height={962}
          alt="Server history shows Server 3 stop at tick 280, Server 1 become leader at 295 and Server 3 restart at 298."
          caption="All 1,000 requests finished and all six servers recovered." />
        <p>I also used Porcupine to check whether overlapping reads and writes could have happened in a valid order, one at a time.</p>
        <p>Then I measured how quickly the database could save rows on my Mac. With two healthy shards I got 29.12 writes per second. When I split the network, that dropped to 18.13.</p>
        <Figure screenshot file="measurements.jpg" width={1422} height={800}
          alt="My local benchmark compares write throughput with one shard, two shards, a stopped leader and a network split."
          caption="I ran 120 requests per test with four workers." />
        <nav className={styles.sources} aria-label="Run the database">
          <a className="inkLine" href={repo + "#run-locally"}>Run locally</a>
          <a className="inkLine" href={repo + "#validation"}>Run the tests</a>
        </nav>
      </section>

      <section id="visitors">
        <Heading group="The public demo">Three visitors, three databases</Heading>
        <p>If we both open the demo and I delete Maya, your copy still says Seattle. I use a browser cookie to route each visitor to a separate database. Tabs in the same browser profile share a session.</p>
        <p>I allow three live sessions at a time. That’s three controllers and 18 database servers running on one machine. When all three spots are in use, the lessons still work.</p>
        <details className={guide.more}>
          <summary>Why I chose ten minutes</summary>
          <p>I wanted enough time to stop a leader, change a row and bring the leader back. I also wanted a waiting visitor to get a turn.</p>
          <p>A session that starts at 2:00 ends at 2:10, even after a refresh. If I close the last tab at 2:03, the spot usually opens around 2:05. I release it after two minutes without a request.</p>
          <p>A visible tab checks for updates every second. That’s why I also set a fixed end time. The gateway finishes any requests in progress, stops the servers and clears the files. The next visitor starts with five sample rows.</p>
        </details>
        <nav className={styles.sources} aria-label="Visitor limits">
          <a className="inkLine" href={source + "deploy/oracle/guest/main.go"}>Session code</a>
          <a className="inkLine" href={source + "deploy/oracle/public/compose.yaml"}>Resource limits</a>
        </nav>
      </section>

      <section id="docker">
        <Heading group="The public demo">How I chose the visitor limit</Heading>
        <p>I simulated one to five visitors in Docker on my Mac. With four visitors, I verified all 240 reads. With five, one server stopped responding in each run and I missed 42 of 300 reads.</p>
        <VisitorResults />
        <p>I set the live limit at three to leave room for restarts and longer visits. I tested 30-second runs on an Apple M1 Pro. A full ten-minute visit on Oracle could give different results.</p>
        <Figure file="docker-flow.svg" height={860} caption="The live demo and my local test"
          alt="On Oracle, Caddy handles browser connections. In a fresh container on my Mac, the test client calls the Go gateway directly. All test traffic stays local." />
        <p>I started a fresh container for each run. Every second, each visitor checked both shards, wrote a different value under the same key and read it back. That let me check whether one visitor could see another’s changes.</p>
        <ScreenshotWalkthrough subject="Docker" folder="docker" steps={dockerScreens} />
        <details className={guide.more}>
          <summary>What went wrong with five visitors?</summary>
          <p>In a separate run I tracked Linux tasks, which include the threads each server uses. Three visitors used up to 147 tasks and four used 196. At five I hit the limit of 240. Linux refused 20 attempts to start more work, and I verified 132 of 150 reads.</p>
          <p>I raised only the task limit to 320 and tried again. All 150 reads finished, but memory use peaked at 305 of 360 MiB. That left 15% free. My target was 20%.</p>
        </details>
        <details className={guide.more}>
          <summary>How I scored each run</summary>
          <p>I tested each visitor count twice. After startup I ran 30 rounds, alternating between Kai and Maya. Each visitor used a different cookie. I raised the session cap only in the test build.</p>
          <p>I matched the public guest service’s limits. All visitors and the test client shared 0.75 of a CPU, 360 MiB of memory, 100 MiB of temporary storage and 240 Linux tasks.</p>
          <p>To pass, every round had to return the right value in under a second. I also required 95% of reads and writes to finish in under 500 ms, at least 20% of memory to stay free, no swapping and no processes killed for lack of memory.</p>
          <p>With five visitors, a server became unreachable in round 7 of one run and round 13 of the other. I skipped 42 write and read pairs after those checks failed. Every completed read returned the right visitor’s value.</p>
        </details>
        <nav className={styles.sources} aria-label="Docker test evidence">
          <a className="inkLine" href="/media/sharded-raft-kv/docker/measurements.json">Raw results (JSON)</a>
          <a className="inkLine" href="/media/sharded-raft-kv/docker/visitor-test.zip" download>Reproduce the test (ZIP)</a>
          <a className="inkLine" href={source + "deploy/oracle/public/compose.yaml"}>Docker limits</a>
        </nav>
      </section>

      <section id="oracle">
        <Heading group="The public demo">How I set up Oracle Cloud</Heading>
        <p>I host the demo on a single Ubuntu machine in Ashburn with 1 GB of memory. I can stop one database server and watch the others recover. If the machine goes down, every live session goes with it.</p>
        <Figure file="oracle-network.svg" height={2470} caption="My Oracle instance, routes and access rules"
          alt="The internet gateway carries replies. I opened port 443 for the website and restricted port 22 to one address for administration." />
        <p>I kept the database ports private and opened the website over HTTPS. These are my setup screens with account details and addresses covered.</p>
        <ScreenshotWalkthrough subject="Oracle" folder="oracle" steps={oracleScreens} />
        <details className={guide.more}>
          <summary>What I deploy to Netlify and Oracle</summary>
          <p>Netlify builds my portfolio from the v3 folder on GitHub. I export the React lessons into its public directory. Once downloaded, those examples run entirely in the browser.</p>
          <p>I deploy the live console separately to Oracle. I build the Next.js interface as static files and run Caddy and the session service in Docker. The sslip.io address points to the machine. Caddy serves the files and forwards API requests to my Go gateway.</p>
        </details>
        <details className={guide.more}>
          <summary>Why I couldn’t share my original link</summary>
          <p>I first connected through an encrypted SSH tunnel from my Mac to Oracle. The link started with 127.0.0.1, which always points back to the computer opening it.</p>
          <p>I gave the public demo a separate service with temporary storage. It can start visitor databases without access to the disk where I keep my own rows.</p>
        </details>
        <nav className={styles.sources} aria-label="Hosting references">
          <a className="inkLine" href={source + "deploy/oracle/public/Caddyfile"}>Web server</a>
          <a className="inkLine" href="https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm">Oracle’s free shapes</a>
          <a className="inkLine" href="https://github.com/jaiminjariwala/jaiminjariwala/blob/main/netlify.toml">Netlify build</a>
        </nav>
      </section>
      <ArticleGuide sections={[
        ["top", project.indexLabel], ["architecture", "System architecture"], ["console", "Leader failure"],
        ["flow", "Request flow"], ["writes", "Following a write"], ["recovery", "Retries and recovery"],
        ["testing", "Failure tests"], ["visitors", "Visitor sessions"], ["docker", "Docker test"], ["oracle", "Oracle setup"],
      ]} />
    </div>
  );
}
