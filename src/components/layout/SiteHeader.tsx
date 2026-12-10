import Link from "next/link";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { APP_NAME } from "./appName";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  return (
    <header className={styles.siteHeader}>
      <div className={styles.siteHeaderContent}>
        <Link href="/" className={styles.siteHeaderAppName}>
          {APP_NAME}
        </Link>
        <AppLinkButton href="/downtimes/new" className={styles.siteHeaderNewDowntimeButton}>
          <span aria-hidden="true" className={styles.siteHeaderNewDowntimeIcon}>
            +
          </span>
          New downtime
        </AppLinkButton>
      </div>
    </header>
  );
}
