export interface ProjectMedia {
  type: "image" | "video";
  src: string;
  label: string;
  poster?: string;
  previewSrc?: string;
  previewStart?: number;
  previewEnd?: number;
  // Bounds in source pixels, applied only to the inline preview.
  previewCrop?: { sourceWidth: number; sourceHeight: number; x: number; y: number; width: number; height: number };
  fallbackSrc?: string;
  mimeType?: string;
  autoPlay?: boolean;
  controls?: boolean;
  aspect?: string;
  frame?: "iphone";
}
export interface PortfolioProject {
  id: string;
  title: string;
  indexLabel: string;
  summary: string;
  month: string;
  description: string;
  detail: string;
  galleries: { items: number[]; caption: string; heading?: string; layout?: "mosaic-first" | "mosaic" | "stacked" }[];
  date?: string;
  additionalDate?: string;
  note?: string;
  aspect?: string;
  links: { label: string; href: string }[];
  media: ProjectMedia[];
}
const componentCrop = (x: number, y: number, width: number, height: number) => ({
  sourceWidth: 2680, sourceHeight: 1784, x, y, width, height,
});

export const portfolioProjects: PortfolioProject[] = [
  {
    id: "sharded-raft-kv",
    indexLabel: "Distributed Database",
    summary: "built in Go with Raft consensus",
    month: "Sep 2026",
    title: "Sharded Distributed Database with Raft Consensus",
    date: "Sep 2026 – Present",
    description:
      "I built a distributed key-value database in Go and a console that shows how it works. You can follow a write across servers, check a read, and see what happens when one of the servers fails.",
    detail:
      "Each shard uses Raft to replicate data across three servers. The Next.js console shows how gRPC requests reach a shard. Write-ahead logs and snapshots let a server recover its state after a restart.",
    galleries: [
      { items: [0], layout: "stacked", caption: "A verified read of key 101 returns Maya from Server 1, the leader of Shard 2." },
      { items: [2, 1, 3], layout: "mosaic", caption: "The console’s examples of sharding, replication and gRPC. Select one to enlarge it." },
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/jaiminjariwala/go-backend-mastery/tree/main/17-sharded-raft-kv",
      },
    ],
    media: [
      {
        type: "image",
        src: "/media/sharded-raft-kv/live-cluster.png",
        label: "Live cluster and verified reads",
        aspect: "1080 / 1458",
      },
      {
        type: "image",
        src: "/media/sharded-raft-kv/replication.png",
        label: "Replication",
        aspect: "1080 / 1336",
      },
      {
        type: "image",
        src: "/media/sharded-raft-kv/sharding.png",
        label: "Sharding",
        aspect: "1080 / 1563",
      },
      {
        type: "image",
        src: "/media/sharded-raft-kv/grpc.png",
        label: "gRPC request routing",
        aspect: "1080 / 1090",
      },
    ],
  },
  {
    id: "component-library",
    indexLabel: "Component Library",
    summary: "a playground for React components",
    month: "Dec 2025",
    title: "Open Source Component Library",
    date: "Dec 2025 – April 2026",
    additionalDate: "Nov 2026 – Dec 2026",
    description:
      "I built a library where you can try a React component, edit its source, and see the result in the same window. The collection includes a folding letter, a draggable canvas, and a folder that opens to reveal photos.",
    detail:
      "I built the editor and community gallery with Next.js and TypeScript. Signed-in users can publish components, fork someone else’s work, and restore earlier versions of their own.",
    galleries: [
      { items: [0, 2, 3, 1, 7], layout: "mosaic-first", caption: "The component editor, live previews, and gallery." },
      { items: [4, 5, 6], layout: "stacked", caption: "Publishing, forking, and restoring a component." },
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/jaiminjariwala/open-source-component-library",
      },
      {
        label: "Live site",
        href: "https://component-library-six-eta.vercel.app",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/component-library-contact-mail-card_ey1nau.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_9,w_1340/component-library-contact-mail-card_ey1nau.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Contact Me (Mail) Card",
        // Showcase the card between the file picker and the document preview.
        previewStart: 9,
        previewEnd: 16.25,
        previewCrop: componentCrop(362, 535, 1138, 780),
        aspect: "2680 / 1784",
      },
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/component-library-folding-letters_pndhej.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_0,w_1340/component-library-folding-letters_pndhej.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Folding Letters",
        previewCrop: componentCrop(488, 428, 886, 994),
        aspect: "2680 / 1784",
      },
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/component-library-figma-canvas_onuwum.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_0,w_1340/component-library-figma-canvas_onuwum.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Figma Canvas",
        previewCrop: componentCrop(378, 533, 1120, 805),
        aspect: "2680 / 1784",
      },
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/component-library-glass-folder_uxjitx.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_0,w_1340/component-library-glass-folder_uxjitx.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Glass Folder",
        previewCrop: componentCrop(632, 666, 600, 480),
        aspect: "2680 / 1784",
      },
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/component-library-feature-create-publish_ah0bvf.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_0,w_1340/component-library-feature-create-publish_ah0bvf.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Create & publish",
        aspect: "2632 / 1820",
      },
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/component-library-feature-fork-remix_e5nl2w.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_0,w_1340/component-library-feature-fork-remix_e5nl2w.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Fork, customize & bookmark",
        aspect: "2632 / 1820",
      },
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/component-library-feature-version-history_lx1atp.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_0,w_1340/component-library-feature-version-history_lx1atp.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Version history: restore & delete",
        aspect: "2704 / 1828",
      },
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/component-library-feature-browse-reuse_fxhgth.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_0,w_1340/component-library-feature-browse-reuse_fxhgth.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Browse, search & reuse",
        aspect: "2632 / 1820",
      },
    ],
  },
  {
    id: "gemini-lite",
    indexLabel: "Gemini Lite",
    summary: "generative interfaces for macOS",
    month: "Dec 2026",
    title: "Gemini Lite",
    aspect: "2900 / 1952",
    date: "Dec 2026 – Present",
    description:
      "Gemini Lite uses generative UI to match the interface to the question.",
    detail:
      "I built the frontend infrastructure for this macOS app end to end. The app routes each question, validates model responses and fetches data as needed. It then chooses what to show in chat, from a short text reply to an interactive view built with SwiftUI or Excalidraw.",
    galleries: [
      { items: [0], heading: "Architecture", caption: "Select part of a diagram and ask Gemini to revise it." },
      { items: [1], heading: "Charts & metrics", caption: "Switch metrics and chart types to compare countries over time." },
      { items: [2], heading: "Live weather", caption: "Scroll through the hours, switch units and expand the week." },
    ],
    links: [{ label: "GitHub", href: "https://github.com/jaiminjariwala/Gemini-Lite" }],
    media: [
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/gemini-lite-architecture_clbp6y.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_22,w_1340/gemini-lite-architecture_clbp6y.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Editable architecture diagrams",
        previewStart: 22,
      },
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/gemini-lite-interactive-charts_u6tooj.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_18,w_1340/gemini-lite-interactive-charts_u6tooj.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Interactive charts and metrics",
        previewStart: 18,
      },
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/gemini-lite-weather_q8o3fl.mp4",
        poster: "https://res.cloudinary.com/deodbdaxc/video/upload/so_15,w_1340/gemini-lite-weather_q8o3fl.jpg",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        label: "Live weather forecasts",
        previewStart: 15,
      },
    ],
  },
  {
    id: "apple-homeview-simulator",
    indexLabel: "HomeView Simulator",
    summary: "a smart home in SwiftUI",
    month: "Nov 2026",
    title: "Apple HomeView Simulator",
    date: "Nov 2026 – Present",
    description:
      "Xcode has no dedicated HomeView simulator. I built one in SwiftUI so developers and designers can try a smart home interface and see exactly which lights each control affects.",
    detail:
      "The demo connects two bedrooms and a bathroom. Tapping a fixture changes a single light, while grouped controls show how several lights respond together.",
    galleries: [
      { items: [0], caption: "Controlling individual lights and groups in HomeView." },
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/jaiminjariwala/apple-homeview-simulator",
      },
    ],
    media: [
      {
        type: "video",
        src: "https://res.cloudinary.com/deodbdaxc/video/upload/homeview-demo-safari-full-resolution_wm4nyy.mp4",
        mimeType: "video/mp4",
        autoPlay: true,
        controls: false,
        poster: "/media/apple-homeview-simulator/homeview-poster.png",
        label: "Bedroom 1, Bedroom 2, and Bathroom 1 lighting demo",
        aspect: "1512 / 1636",
      },
    ],
  },
];
