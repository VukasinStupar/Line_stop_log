import { cacheLife } from "next/cache";
import { APP_NAME, APP_TAGLINE } from "./appName";
import styles from "./SiteFooter.module.css";

async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const currentYear = await getCurrentYear();
  return (
    <footer className={styles.siteFooterBar}>
      <div className={styles.siteFooterInner}>
        <p className={styles.siteFooterAppName}>
          {APP_NAME} &middot; {currentYear}
        </p>
        <p className={styles.siteFooterTagline}>{APP_TAGLINE}</p>
      </div>
    </footer>
  );
}
