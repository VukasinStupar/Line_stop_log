import Link from "next/link";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { APP_NAME, APP_TAGLINE } from "./appName";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  return (
    <header className={styles.siteHeaderBar}>
      <div className={styles.siteHeaderInner}>
        <Link href="/" className={styles.siteHeaderHomeLink}>
          <span className={styles.siteHeaderHomeLinkName}>{APP_NAME}</span>
          <span className={styles.siteHeaderHomeLinkTagline}>{APP_TAGLINE}</span>
        </Link>
        <nav aria-label="Main" className={styles.siteHeaderNavigation}>
          <AppLinkButton href="/summary" variant="secondary" className={styles.siteHeaderSummaryButton}>
            Summary
          </AppLinkButton>
          <AppLinkButton href="/downtimes/new" className={styles.siteHeaderCreateButton}>
            <span aria-hidden="true" className={styles.siteHeaderCreateButtonIcon}>
              +
            </span>
            New downtime
          </AppLinkButton>
        </nav>
      </div>
    </header>
  );
}
