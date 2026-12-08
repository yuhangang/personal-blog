import type { Metadata } from "next";
import PageCover from "@/components/common/PageCover/PageCover";
import HomeIntro from "@/components/home/HomeIntro/HomeIntro";
import HomeOpeningStage from "@/components/home/HomeOpeningStage/HomeOpeningStage";
import HomePhotography from "@/components/home/HomePhotography/HomePhotography";
import styles from "./home.module.scss";

export const metadata: Metadata = {
  title: "Yu Hang Ang",
  description:
    "Yu Hang Ang, software engineer in Kuala Lumpur. Mobile and web work, plus photography.",
};

export default function Home() {
  return (
    <main className={styles.page} data-theme="dark">
      <HomeOpeningStage
        headline={
          <>
            Explore, <em>Evolve</em>
          </>
        }
        cover={
          <PageCover
            src="https://cdn.yuhangang.com/images/yuhang_at_penang.webp"
            alt="Yu Hang Ang sitting in a folding chair on a pier at Butterworth, Penang, looking toward Penang Island across the strait"
            credit="Butterworth Pier, Penang"
            ariaLabel="Home cover"
            focal="penang"
            stickyParallax
            compact
            radialScrim
          />
        }
        intro={<HomeIntro />}
      />

      <div className={styles.sheet}>
        <HomePhotography />
      </div>
    </main>
  );
}
