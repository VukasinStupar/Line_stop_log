import type { Metadata } from "next";
import { CreateDowntimeForm } from "@/components/downtimes/CreateDowntimeForm";
import { APP_NAME } from "@/components/layout/appName";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `New downtime | ${APP_NAME}`,
};

export default function NewDowntimePage() {
  return (
    <main className={styles.newDowntimePage}>
      <h1 className={styles.newDowntimePageTitle}>New downtime</h1>
      <CreateDowntimeForm />
    </main>
  );
}
