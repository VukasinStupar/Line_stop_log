import { formatDowntimeDuration } from "@/domain/downtimeDuration";
import { formatStatisticsDowntimeCount, type StatisticsGroup } from "./statisticsGroups";
import styles from "./StatisticsColumnChart.module.css";

type StatisticsColumnChartProps = {
  group: StatisticsGroup;
};

const SLOT_WIDTH = 130;
const MIN_VIEW_WIDTH = 480;
const VIEW_HEIGHT = 310;
const PLOT_TOP = 40;
const BASELINE_Y = 236;
const PLOT_HEIGHT = BASELINE_Y - PLOT_TOP;
const COLUMN_WIDTH = 64;
const COLUMN_CORNER_RADIUS = 6;
const VALUE_GAP = 10;
const LABEL_FIRST_LINE_Y = 262;
const LABEL_LINE_HEIGHT = 21;
const LABEL_MAX_LINE_LENGTH = 11;
const FULL_PERCENT = 100;
const MIN_RENDERED_WIDTH_RATIO = 0.66;
const MAX_RENDERED_WIDTH_RATIO = 1.25;

function splitLabelIntoLines(label: string): string[] {
  return label.split(" ").reduce<string[]>((lines, word) => {
    const lastLine = lines.at(-1);
    if (lastLine !== undefined && lastLine.length + 1 + word.length <= LABEL_MAX_LINE_LENGTH) {
      return [...lines.slice(0, -1), `${lastLine} ${word}`];
    }
    return [...lines, word];
  }, []);
}

function describeStatisticsGroup(group: StatisticsGroup): string {
  return group.rows
    .map((row) => `${row.label}: ${formatDowntimeDuration(row.minutes)}, ${formatStatisticsDowntimeCount(row.count)}`)
    .join("; ");
}

export function StatisticsColumnChart({ group }: StatisticsColumnChartProps) {
  const captionId = `summary-chart-per-${group.id}-caption`;
  const descriptionId = `summary-chart-per-${group.id}-description`;
  const slotsWidth = group.rows.length * SLOT_WIDTH;
  const viewWidth = Math.max(MIN_VIEW_WIDTH, slotsWidth);
  const firstSlotX = (viewWidth - slotsWidth) / 2;
  const renderedWidthLimits = {
    minWidth: `${viewWidth * MIN_RENDERED_WIDTH_RATIO}px`,
    maxWidth: `${viewWidth * MAX_RENDERED_WIDTH_RATIO}px`,
  };

  return (
    <figure className={styles.statisticsColumnChartFigure}>
      <figcaption id={captionId} className={styles.statisticsColumnChartCaption}>
        Total time {group.title.toLowerCase()}
      </figcaption>
      <div className={styles.statisticsColumnChartScroller}>
        <svg
          role="img"
          aria-labelledby={`${captionId} ${descriptionId}`}
          viewBox={`0 0 ${viewWidth} ${VIEW_HEIGHT}`}
          className={styles.statisticsColumnChartCanvas}
          style={renderedWidthLimits}
        >
          <desc id={descriptionId}>{describeStatisticsGroup(group)}</desc>
          {group.rows.map((row, index) => {
            const centerX = firstSlotX + index * SLOT_WIDTH + SLOT_WIDTH / 2;
            const columnHeight = (row.barPercent / FULL_PERCENT) * PLOT_HEIGHT;
            const columnTopY = BASELINE_Y - columnHeight;
            return (
              <g key={row.id}>
                <rect
                  x={centerX - COLUMN_WIDTH / 2}
                  y={columnTopY}
                  width={COLUMN_WIDTH}
                  height={columnHeight}
                  rx={COLUMN_CORNER_RADIUS}
                  className={styles.statisticsColumnChartColumn}
                />
                <text x={centerX} y={columnTopY - VALUE_GAP} className={styles.statisticsColumnChartValue}>
                  {formatDowntimeDuration(row.minutes)}
                </text>
                <text x={centerX} y={LABEL_FIRST_LINE_Y} className={styles.statisticsColumnChartLabel}>
                  {splitLabelIntoLines(row.label).map((labelLine, lineIndex) => (
                    <tspan key={`${lineIndex}-${labelLine}`} x={centerX} dy={lineIndex === 0 ? 0 : LABEL_LINE_HEIGHT}>
                      {labelLine}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
          <line x1={0} x2={viewWidth} y1={BASELINE_Y} y2={BASELINE_Y} className={styles.statisticsColumnChartBaseline} />
        </svg>
      </div>
    </figure>
  );
}
