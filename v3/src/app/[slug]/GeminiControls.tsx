"use client";

import { useEffect, useState } from "react";
import { ArticleGuide as Guide } from "./ArticleGuide";
import styles from "./Gemini.module.css";

const geminiFlow = `flowchart LR
    V[On-device dictation] --> A[SwiftUI composer]
    A --> B[WorkspaceStore]
    K[Keychain] -.-> B
    B --> C[Local parser]
    B --> D[Gemini API]
    C --> W[WeatherClient]
    C --> S[StatisticsClient]
    D --> W
    D --> S
    W --> O[Open-Meteo]
    O --> F[Forecast]
    S --> I[World Bank]
    S --> G[Gemini Search]
    I --> M[Chart]
    G --> M
    D --> T[Chat reply]
    D --> P[Diagram preview]
    P --> E[Excalidraw]
    E -. Area edit .-> B
    F --> L[Saved workspace]
    M --> L
    E --> L
    T --> L`;

export function MermaidSource({ mermaid = geminiFlow }: { mermaid?: string }) {
  const [status, setStatus] = useState("Copy");
  useEffect(() => {
    if (status === "Copy") return;
    const timer = setTimeout(() => setStatus("Copy"), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <details className={styles.source}>
      <summary>Mermaid source</summary>
      <button type="button" aria-live="polite" onClick={async () => {
        try {
          await navigator.clipboard.writeText(mermaid);
          setStatus("Copied");
        } catch {
          setStatus("Select text to copy");
        }
      }}>{status}</button>
      <pre tabIndex={0}>{mermaid.split("\n").map((line, i) => (
        <code key={line}><span aria-hidden="true">{i + 1}</span>{line.split(/(flowchart|-->|-\.->|-\. Area edit \.->|\[.*?\])/).map((part, j) =>
          <span key={j} className={part.startsWith("[") ? styles.label : part.trim().length > 2 ? styles.keyword : undefined}>{part}</span>
        )}{"\n"}</code>
      ))}</pre>
    </details>
  );
}

const sections = [
  ["top", "Gemini Lite"], ["problem", "Problem"], ["action", "Action"], ["solution", "Solution"],
  ["goals", "Future Goals"], ["standards", "Design standards"], ["demos", "See it in action"],
  ["why", "Why I’m building it"], ["how", "How it works"], ["architecture", "System architecture"],
  ["flow", "Request flow"], ["credits", "Credits & inspiration"],
];

export function ArticleGuide() {
  return <Guide sections={sections} />;
}
