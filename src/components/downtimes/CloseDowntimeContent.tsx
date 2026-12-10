import { ResetOnLeave } from "@/components/layout/ResetOnLeave";
import { DOWNTIME_CLOSE_MESSAGES } from "@/domain/closeDowntimeValidation";
import { getDowntimeById } from "@/server/downtimeService";
import { CloseDowntimeForm } from "./CloseDowntimeForm";
import { DowntimeCloseSummary } from "./DowntimeCloseSummary";
import { DowntimeCloseUnavailable } from "./DowntimeCloseUnavailable";

type CloseDowntimeContentProps = {
  params: Promise<{ id: string }>;
};

export async function CloseDowntimeContent({ params }: CloseDowntimeContentProps) {
  const { id } = await params;
  const downtime = await getDowntimeById(id);

  if (downtime === null) {
    return <DowntimeCloseUnavailable message={DOWNTIME_CLOSE_MESSAGES.notFound} />;
  }
  if (downtime.endDate !== null) {
    return <DowntimeCloseUnavailable message={DOWNTIME_CLOSE_MESSAGES.alreadyClosed} />;
  }

  return (
    <>
      <DowntimeCloseSummary downtime={downtime} />
      <ResetOnLeave>
        <CloseDowntimeForm downtimeId={downtime.id} startDate={downtime.startDate} />
      </ResetOnLeave>
    </>
  );
}
