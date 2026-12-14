"use client";

import { ArticleGuide as Guide } from "./ArticleGuide";

const sections = [
  ["top", "Gemini Lite"], ["problem", "Problem"], ["action", "Action"], ["solution", "Solution"],
  ["goals", "Future Goals"], ["standards", "Design standards"], ["demos", "See it in action"],
  ["why", "Why I’m building it"], ["how", "How it works"], ["architecture", "System architecture"],
  ["flow", "Request flow"], ["credits", "Credits & inspiration"],
];

export function ArticleGuide() {
  return <Guide sections={sections} />;
}
