import { FlowDiagram } from "./FlowDiagram";
import type { PortfolioProject } from "@/portfolioProjects";
import { HeadingCurve } from "../HeadingCurve";
import { Highlight } from "../Highlight";
import { ArticleGuide } from "./ArticleGuide";
import { ProjectGallery } from "./ProjectGallery";
import { RaftCluster } from "./RaftCluster";
import styles from "./Gemini.module.css";

export function RaftArticle({ project }: { project: PortfolioProject }) {
  const repo = project.links[0].href;
  const source = repo.replace("/tree/", "/blob/") + "/";
  return (
    <div className={styles.story}>
      <p className={styles.lead}>I built a distributed key-value database in Go to answer one question. <Highlight>If the server that saved a row goes offline, can I still read it?</Highlight></p>
      <nav className="links" aria-label="Project links"><a href="https://raft.193-122-230-228.sslip.io/">Try the live demo</a><a href={repo}>GitHub</a></nav>

      <section id="flow" className={styles.intro}>
        <h2 className={styles.parentHeading}><HeadingCurve />How the demo works</h2>
        <p>Open the demo and you get your own two shards for ten minutes. Try deleting a key or stopping a leader. Other visitors keep their own data and servers.</p>
        <FlowDiagram name="routing" description="Caddy accepts HTTPS requests on one Oracle VM. Each browser session gets a separate Go controller and six replicas. Key 102 goes to Shard 1 and key 101 goes to Shard 2. Only the selected shard needs to confirm a write." />
        <p>Caddy receives the encrypted request on one Oracle Cloud VM. A session cookie tells the gateway which cluster is yours. Each write takes just one of the two paths shown here.</p>
        <nav className={styles.sources} aria-label="Demo source">
          <a className="inkLine" href={source + "deploy/oracle/guest/main.go"}>Session isolation</a>
          <a className="inkLine" href={source + "deploy/oracle/public/Caddyfile"}>HTTPS</a>
        </nav>
      </section>

      <section id="architecture" className={styles.intro}>
        <h2 className={styles.parentHeading}><HeadingCurve />How does a key find its server?</h2>
        <p>The Go controller hashes each key to pick one of two shards. Each shard runs three separate Go processes. One leads the group and the other two follow it. Key 101 belongs to Shard 2, so the controller sends the request to that shard’s leader over gRPC.</p>
        <RaftCluster />
        <ProjectGallery project={{ ...project, galleries: [project.galleries[1]] }} />
        <nav className={styles.sources} aria-label="Cluster source">
          <a className="inkLine" href={source + "sharding.go"}>Key routing</a>
          <a className="inkLine" href={source + "cluster.go"}>Raft elections</a>
          <a className="inkLine" href={source + "grpc_transport.go"}>gRPC transport</a>
        </nav>
      </section>

      <section id="console">
        <h2>Watching the cluster</h2>
        <p>I built a Next.js console so I could stop a server, isolate it from its peers and watch the others elect a leader. Each table shows the rows one server has applied.</p>
        <p>The console polls those tables at different times. To check whether Maya is still there, I use <strong>Read row</strong>. The leader has to get a majority to agree on a new log entry called a read barrier before it can return the value. An isolated leader can’t pass that check.</p>
        <ProjectGallery project={{ ...project, galleries: [project.galleries[0]] }} />
      </section>

      <section id="writes">
        <span className={styles.parentHeading}><HeadingCurve />When can the database say “saved”?</span>
        <h3>Following a write</h3>
        <p>The leader records the write in its own log and sends it to both followers. Once one follower has also stored it and replied, two of the three servers have the entry. That’s the majority Raft needs to commit the write.</p>
        <FlowDiagram name="writes" description="The leader logs 101 = Maya and replicates it to both followers. After at least one acknowledges, the leader commits, applies and persists the write before returning a receipt." />
        <nav className={styles.sources} aria-label="Write source">
          <a className="inkLine" href={source + "client.go"}>Client requests</a>
          <a className="inkLine" href={source + "api/raftv1/raft.proto"}>RPC definitions</a>
        </nav>
      </section>

      <section id="recovery">
        <h2>Retries and recovery</h2>
        <p>What if the write succeeds but the reply never reaches the client? I gave each request an ID. If the client retries the same write with that ID, the database can return the original receipt without applying the change twice.</p>
        <p>Each server keeps a write-ahead log on disk. A snapshot captures the committed rows and their receipts so the server can discard older log entries. When a server falls behind, it can load a snapshot and catch up on the remaining changes.</p>
        <nav className={styles.sources} aria-label="Recovery source">
          <a className="inkLine" href={source + "storage.go"}>Write-ahead log</a>
          <a className="inkLine" href={source + "snapshot.go"}>Snapshots</a>
        </nav>
      </section>

      <section id="testing">
        <h2>Testing the database</h2>
        <p>The tests cover leader elections, lost connections, process crashes and restarts. I also used Porcupine to check whether overlapping reads and writes could have happened in a valid order, one at a time.</p>
        <p>All six processes run on one machine in the local setup. Stopping a process lets me test how the cluster handles a failed replica. A failure of the host would take down all six.</p>
        <nav className={styles.sources} aria-label="Run the database">
          <a className="inkLine" href={repo + "#run-locally"}>Run locally</a>
          <a className="inkLine" href={repo + "#validation"}>Run the tests</a>
        </nav>
      </section>
      <ArticleGuide sections={[
        ["top", "Sharded Raft KV"], ["flow", "Request flow"], ["architecture", "System architecture"], ["console", "Watching the cluster"],
        ["writes", "Following a write"], ["recovery", "Retries and recovery"], ["testing", "Testing the database"],
      ]} />
    </div>
  );
}
