import Image from "next/image";
import Link from "next/link";
import { getCloudinaryUrl, seattleInternship } from "@/galleryData";
import { HeadingCurve } from "../HeadingCurve";
import { DrawStroke } from "../DrawStroke";
import { Highlight } from "../Highlight";
import { ArticleGuide } from "../[slug]/ArticleGuide";
import { ProjectGallery } from "../[slug]/ProjectGallery";
import { ProjectHome } from "../[slug]/ProjectHome";
import { ClosingLine } from "./ClosingLine";
import styles from "./Amazon.module.css";

const amazonMedia = (original: string, preview: string, fallback: string) => {
  const base = "https://res.cloudinary.com/deodbdaxc/image/upload/";
  return { src: base + original, previewSrc: base + preview, fallbackSrc: "/images/amazon/" + fallback };
};

export const metadata = {
  title: "Amazon",
  description: "Prototyping Alexa+ Conversational Automations across four Echo devices and the Alexa mobile app, building the Echo Devices SDK, and designing Map View for Echo Show 16.",
};

export default function Amazon() {
  return (
    <main id="top" className="article project">
      <ProjectHome />
      <article className={styles.story}>
        <header className="title">
          <h1>Amazon</h1>
          <span className="meta">June – Aug 2026</span>
        </header>
        <p>
          Design Technologist I Intern, Alexa Home Team<br />
          <span className="detail">Devices &amp; Services Group · Seattle, WA</span>
        </p>
        <p>
          I built Alexa+ prototypes that <strong>updated the screen as you spoke</strong>.
          On Echo Show, saying “all the lights” selected every light. Adding
          “except the bedroom lamps” immediately removed those lamps from the
          selection.
        </p>
        <p>
          <strong>At least four teams</strong> used the Echo Devices SDK I built
          from scratch to get a conversational interface running on Echo hardware
          in <strong>under two hours</strong>. The SDK automated cloud setup
          using a sanctioned AWS account, cutting setup time from over two days
          to about 90 seconds.
        </p>
        <ProjectGallery intro project={{
          id: "amazon",
          media: [
            { type: "image", ...amazonMedia("echo-show-white_l9kzj1.png", "echo-show-white-preview_jnhwy3.webp", "echo-show-white.png"), label: "White Echo Show displaying a clock and a dog playing fetch" },
            { type: "image", ...amazonMedia("echo-dot_a7i1c3.png", "echo-dot-preview_girdtj.webp", "echo-dot.png"), label: "Echo Dot with clock" },
            { type: "image", ...amazonMedia("routines_a9btv5.png", "routines-preview_ufwuie.webp", "routines.png"), label: "Earlier Alexa Routines interface", frame: "iphone" },
          ],
          galleries: [{
            layout: "mosaic",
            items: [0, 1, 2],
            caption: "These public images show Echo Show, Echo Dot and an earlier version of Alexa Routines. My Alexa+ prototypes are confidential.",
          }],
        }} />

        <section id="automations">
          <h2>Conversational Automations</h2>
          <p className={styles.question}><HeadingCurve />Could Alexa+ set up the right routine from one request, without asking you to repeat details?</p>
          <blockquote>
            “Alexa, turn off all the lights <Highlight>except the bedroom lamps</Highlight> at
            10 PM on weekdays. On weekends, make that 11 PM.”
            <span className={styles.note} aria-hidden="true">
              <svg viewBox="0 0 16 46"><path d="M2 2 Q7 4 13 4 L11 42 2 44" /></svg>
              Even on weekends
            </span>
          </blockquote>
          <p>
            The prototype had to keep track of the devices, exceptions and
            schedules as the request unfolded. Once it had everything it needed,
            Alexa set the routine and confirmed it. Asking for the same details
            again risked losing people halfway through setup.
          </p>
          <p>
            I built production-ready prototypes for four Echo devices and designed
            the interactions for the Alexa mobile app. Other scenarios included
            setting reminders and having coffee ready when you wake up.
          </p>
          <h3>How Alexa responded on each device</h3>
          <dl>
            <dt>Echo Show</dt>
            <dd>The selected lights and the weekday and weekend schedules appeared on screen as you described them.</dd>
            <dt>Echo Dot</dt>
            <dd>Alexa confirmed the routine in one short reply so you didn’t have to remember a list of options.</dd>
            <dt>Alexa app</dt>
            <dd>One spoken request replaced tapping through separate controls for devices, days and times.</dd>
          </dl>
        </section>

        <section id="sdk">
          <h2>Echo Devices SDK</h2>
          <p>
            Testing a conversation meant getting a working interface onto
            an Echo device. The SDK automated developer mode setup, AWS
            provisioning and IAM permissions.
          </p>
          <p>
            With Figma MCP, teams could reuse Alexa components from their
            designs in React Native. The SDK adapted each layout to the display
            without asking developers for screen dimensions.
          </p>
          <p>
            As someone spoke, the SDK converted speech to text and updated
            the interface in real time. That let teams test how the screen
            responded halfway through a request.
          </p>
          <span className={styles.question}><HeadingCurve />What changed for developers?</span>
          <h3>Setup and deployment</h3>
          <dl className={styles.results}>
            <dt>Cloud setup</dt>
            <dd>
              Over two days
              <DrawStroke className={styles.arrow} viewBox="0 0 22 14" role="img" aria-label="reduced to"
                duration={320} strokes={["M2 7.5Q10 6.5 20 7", "M14 1.5 20 7l-6.5 5.5"]} />
              <strong>about 90 seconds</strong>
            </dd>
            <dt>Deployment errors</dt>
            <dd><strong>90% fewer</strong> after automation</dd>
          </dl>
        </section>

        <section id="map-view">
          <h2>Map View on Echo Show 16</h2>
          <p>
            Map View lets you control smart home devices from a 3D floor plan.
            I worked with a colleague on the interaction design for the next
            Alexa+ version. I then built a production-ready prototype that
            managers and stakeholders could test directly on Echo Show 16.
          </p>
          <ProjectGallery project={{
            id: "amazon",
            media: [{
              type: "image",
              ...amazonMedia("alexa-home-map_jz5bxa.webp", "alexa-home-map-preview_viwncb.webp", "alexa-home-map.webp"),
              label: "Echo Show 16 displaying a 3D overhead view of a home in Alexa Home Map",
              aspect: "16 / 9",
            }],
            galleries: [{
              layout: "stacked",
              items: [0],
              caption: "Alexa Home Map on Echo Show 16, courtesy of Amazon News.",
            }],
          }} />
        </section>

        <section id="prototypes">
          <h2>Prototypes and reviews</h2>
          <p>
            I built and tested <strong>17+ prototypes</strong> on Alexa devices
            and took part in code reviews. In stakeholder
            reviews, managers tried the prototypes themselves. They could
            change a request as they spoke and watch the interface respond.
          </p>
          <p>
            When another team needed a working prototype, I delivered one in hours
            using the SDK. A senior manager invited me to the next day’s
            Panos Panay Day executive demo in Bellevue.
          </p>
          <ClosingLine>I received an incline at the end of my internship.</ClosingLine>
        </section>

        <figure className={styles.seattle}>
          <div>
            <Image src={getCloudinaryUrl(seattleInternship.desk, 800)} alt="My desk overlooking downtown Seattle" width={800} height={600} unoptimized />
            <Image src={getCloudinaryUrl(seattleInternship.bottle, 480)} alt="My water bottle with GW, Amazon and Alexa stickers" width={480} height={640} unoptimized />
          </div>
          <figcaption>Summer 2026 · <Link className="inkLine" href="/travel#seattle">View the Seattle album</Link></figcaption>
        </figure>

        <ArticleGuide sections={[
          ["top", "Amazon"], ["automations", "Conversational Automations"],
          ["sdk", "Echo Devices SDK"], ["map-view", "Map View"],
          ["prototypes", "Prototypes and reviews"],
        ]} />
      </article>
    </main>
  );
}
