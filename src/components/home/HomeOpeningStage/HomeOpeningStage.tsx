import type { ReactNode } from "react";
import styles from "./HomeOpeningStage.module.scss";

interface HomeOpeningStageProps {
  cover: ReactNode;
  intro: ReactNode;
}

export default function HomeOpeningStage({
  cover,
  intro,
}: HomeOpeningStageProps) {
  return (
    <div className={styles.stage}>
      {cover}
      <div className={styles.introSheet}>{intro}</div>
    </div>
  );
}
