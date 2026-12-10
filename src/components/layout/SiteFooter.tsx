import { cacheLife } from "next/cache";
import { APP_NAME } from "./appName";
import styles from "./SiteFooter.module.css";

async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const currentYear = await getCurrentYear();
  return (
    <footer className={styles.siteFooter}>
      <p className={styles.siteFooterContent}>
        {APP_NAME} &middot; {currentYear}
      </p>
    </footer>
  );
}
