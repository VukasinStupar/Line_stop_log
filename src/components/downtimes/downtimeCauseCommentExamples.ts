import { isDowntimeCause, type DowntimeCause } from "@/domain/downtime";

const DOWNTIME_CAUSE_COMMENT_EXAMPLES: Record<DowntimeCause, string> = {
  mechanical_failure: "Gearbox of conveyor 2 broke down and the shaft had to be replaced.",
  material_shortage: "No plastic granulate left at the line, waited for a delivery from the warehouse.",
  overload: "Main motor tripped on overcurrent after the line ran above its rated speed.",
  quality_issue: "Parts failed the dimension check, line stopped until the mold was adjusted.",
  planned_maintenance: "Scheduled lubrication of the press and calibration of the sensors.",
  other: "Power outage in hall A stopped the line until the supply was restored.",
};

const COMMENT_PLACEHOLDER_WITHOUT_CAUSE = "Select a cause to see an example comment.";

export function getDowntimeCommentPlaceholder(cause: string): string {
  if (!isDowntimeCause(cause)) {
    return COMMENT_PLACEHOLDER_WITHOUT_CAUSE;
  }
  return `Example: ${DOWNTIME_CAUSE_COMMENT_EXAMPLES[cause]}`;
}
