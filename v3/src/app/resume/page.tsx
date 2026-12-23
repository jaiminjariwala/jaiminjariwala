import { Masthead } from "../Masthead";
import { ResumeViewer } from "./ResumeViewer";
import styles from "./Resume.module.css";

export const metadata = { title: "Résumé" };

export default function Resume() {
  return (
    <main className={styles.resume}>
      <Masthead showBio={false} />
      <ResumeViewer />
    </main>
  );
}
