"use client";

import { AppButton } from "@/components/ui/AppButton";
import styles from "./error.module.css";

type RootErrorPageProps = {
  error: unknown;
  retry: () => void;
};

export default function RootErrorPage({ retry }: RootErrorPageProps) {
  return (
    <main className={styles.rootErrorPage}>
      <h1 className={styles.rootErrorPageTitle}>Something went wrong</h1>
      <p className={styles.rootErrorPageMessage}>The data could not be loaded. Please try again.</p>
      <AppButton className={styles.rootErrorPageRetryButton} onClick={retry}>
        Try again
      </AppButton>
    </main>
  );
}
