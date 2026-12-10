"use client";

import { useId } from "react";
import { AppButton } from "@/components/ui/AppButton";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import styles from "./error.module.css";

type RootErrorPageProps = {
  error: unknown;
  retry: () => void;
};

export default function RootErrorPage({ retry }: RootErrorPageProps) {
  const headingId = useId();

  return (
    <main className={styles.rootErrorPageMain}>
      <section role="alert" aria-labelledby={headingId} className={styles.rootErrorPagePanel}>
        <p className={styles.rootErrorPageEyebrow}>Error</p>
        <h1 id={headingId} className={styles.rootErrorPageHeading}>
          Something went wrong
        </h1>
        <p className={styles.rootErrorPageText}>The data could not be loaded. Please try again.</p>
        <div className={styles.rootErrorPageActions}>
          <AppButton className={styles.rootErrorPageRetryAction} onClick={retry}>
            Try again
          </AppButton>
          <AppLinkButton href="/" variant="secondary" className={styles.rootErrorPageHomeAction}>
            Back to downtimes
          </AppLinkButton>
        </div>
      </section>
    </main>
  );
}
