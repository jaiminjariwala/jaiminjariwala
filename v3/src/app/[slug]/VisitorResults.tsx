import trialData from "../../../public/media/sharded-raft-kv/docker/measurements.json";
import guide from "./RaftGuide.module.css";

export function VisitorResults() {
  const counts = Array.from(new Set(trialData.trials.map(trial => trial.Visitors)));
  return (
    <>
      <table className={guide.results} aria-label="Local Docker results by simultaneous visitor count">
        <thead>
          <tr>
            <th scope="col">Visitors</th>
            <th scope="col">Verified reads</th>
            <th scope="col">Peak RAM</th>
            <th scope="col">95% within</th>
            <th scope="col">Passed</th>
          </tr>
        </thead>
        <tbody>
          {counts.map(count => {
            const trials = trialData.trials.filter(trial => trial.Visitors === count);
            const planned = trials.reduce((total, trial) => total + trial.Seconds * count, 0);
            const verified = trials.flatMap(trial => trial.Samples).reduce((total, user) => total + user.Verified, 0);
            const peak = Math.max(...trials.map(t => t.PeakBytes)) / (1024 * 1024);
            const p95 = Math.max(...trials.map(t => t.P95US)) / 1000;
            return (
              <tr key={count} className={count === 3 ? guide.current : undefined}>
                <th scope="row">{count}</th>
                <td>{verified}/{planned}</td>
                <td>{peak.toFixed(1)} MiB</td>
                <td>{Math.ceil(p95)} ms</td>
                <td>{trials.filter(t => t.Passed).length}/{trials.length}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={guide.note}>Read counts cover both runs. The time shows how quickly 95% of successful reads and writes finished. For time and memory, I used the higher of the two results.</p>
    </>
  );
}
