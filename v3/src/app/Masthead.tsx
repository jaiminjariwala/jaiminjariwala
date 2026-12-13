"use client";

import { useEffect, useState } from "react";

const easternTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export function Masthead() {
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
    <header className="masthead">
      <h1>Jaimin Jariwala</h1>
      <span className="location">
        Washington D.C.
        {now && (
          <time dateTime={now.toISOString()}>
            {" · "}
            {easternTime.formatToParts(now).map(({ value }) =>
              value === ":" ? <span key="colon" className="clockColon">:</span> : value
            )}
          </time>
        )}
      </span>
    </header>
  );
}
