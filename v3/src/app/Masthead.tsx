"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const easternTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export function Masthead() {
  const [portrait, setPortrait] = useState(
    "https://res.cloudinary.com/deodbdaxc/image/upload/w_108,q_auto/jaimin-portrait_sy2fbc.webp"
  );
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer: number;
    function update() {
      window.clearTimeout(timer);
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(update, 60_000 - current.getTime() % 60_000);
    }

    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <>
      <Image className="portrait" src={portrait} onError={() => setPortrait("/jaimin-portrait.webp")} alt="" width={36} height={36} unoptimized priority />
      <header className="masthead">
        <h1>Jaimin Jariwala</h1>
        <span className="location">
          Washington D.C.
          {now && (
            <time dateTime={now.toISOString()}>
              <span className="timeSeparator"> · </span>{easternTime.format(now)}
            </time>
          )}
        </span>
        <div className="intro">
          <p className="detail">Software Engineer · Frontend &amp; Full Stack</p>
          <p>I’m interested in how the way we interact with computers will change as they become more capable. Lately, I’ve been thinking about what it would feel like to have an interface take shape as we speak, and evolve as we change our minds.</p>
          <p>I enjoy working across the stack, from the smallest details of an interaction to the distributed systems underneath.</p>
        </div>
      </header>
    </>
  );
}
