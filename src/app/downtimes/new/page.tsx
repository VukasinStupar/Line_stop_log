import type { Metadata } from "next";
import Link from "next/link";
import { CreateDowntimeForm } from "@/components/downtimes/CreateDowntimeForm";
import { APP_NAME } from "@/components/layout/appName";
import { ResetOnLeave } from "@/components/layout/ResetOnLeave";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `New downtime | ${APP_NAME}`,
};

export default function NewDowntimePage() {
  return (
    <main className={styles.newDowntimePageMain}>
      <header className={styles.newDowntimePageIntro}>
        <Link href="/" className={styles.newDowntimePageBackLink}>
          <span aria-hidden="true">&larr;</span> Back to downtimes
        </Link>
        <h1 className={styles.newDowntimePageHeading}>New downtime</h1>
        <p className={styles.newDowntimePageLead}>
          Record when the line stopped, why, and when it started again. Leave the end date empty if the line is still
          stopped.
        </p>
      </header>
      <ResetOnLeave>
        <CreateDowntimeForm />
      </ResetOnLeave>
    </main>
  );
}
