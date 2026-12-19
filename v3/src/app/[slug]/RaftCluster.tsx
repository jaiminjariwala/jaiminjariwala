"use client";

import { useState } from "react";
import styles from "./RaftCluster.module.css";

const outcomes = [
  "Server 1 leads Shard 2. A verified read of key 101 returns Maya.",
  "Servers 2 and 3 elect Server 2. Together they can still verify that key 101 holds Maya.",
  "Server 3 still has a copy of Maya, but it can’t verify a read or commit a write alone. Shard 1 still works.",
];

export function RaftCluster() {
  const [stopped, setStopped] = useState(0);
  return (
    <figure className={styles.demo}>
      <div className={styles.map}>
        <div className={styles.request}>Read key 101</div>
        <svg width="60" height="36" aria-hidden="true">
          <path d="M30 1Q29 18 30 33m-5-6 5 7 5-7" />
          <text x="37" y="21" textAnchor="start">HTTP</text>
        </svg>
        <div className={styles.controller}>Go controller</div>
        <svg viewBox="0 0 480 52" width="100%" aria-hidden="true">
          <g stroke="#a4acb5">
            <path strokeDasharray="4 5" d="M120 50V27Q120 16 131 16H240" />
            <path d="M115 43l5 7 5-7" />
          </g>
          <path className={styles.route} d="M240 0V8Q240 16 250 16H349Q360 16 360 27V50M355 43l5 7 5-7" />
          <text x="302" y="39">gRPC</text>
        </svg>
        <div className={styles.shards}>
          {[1, 2].map(shard => {
            const down = shard === 2 ? stopped : 0;
            return (
              <div key={shard}>
                <div className={styles.name}>Shard {shard}</div>
                <div className={styles.pair}>{shard === 2 ? "101 = Maya" : "102 = Noah"}</div>
                {[0, 1, 2].map(i => {
                  const role = i < down ? "Offline" : i === down && down < 2 ? "Leader" : "Follower";
                  return (
                    <div key={i} className={styles.row} data-role={role}>
                      <span>Server {i + 1}</span><span>{role}</span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div className={styles.controls}>
        <span>Simulation</span>
        <button disabled={stopped === 2} onClick={() => setStopped(stopped + 1)}>
          {stopped === 0 ? "Stop the leader" : stopped === 1 ? "Stop Server 2" : "Two servers offline"}
        </button>
        <button disabled={!stopped} onClick={() => setStopped(0)}>Reset</button>
      </div>
      <figcaption aria-live="polite">{outcomes[stopped]}</figcaption>
    </figure>
  );
}
