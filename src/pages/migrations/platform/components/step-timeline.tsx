import { type FC, useMemo } from "react";
import dayjs from "dayjs";
import { IconAlertTriangle, IconCircleCheck } from "@tabler/icons-react";
import { ProgressBar, StepsTimeline } from "@/components/common";
import { useTheme } from "@/theme";
import {
  PlatformMigrationItemState,
  type IPlatformMigrationItem,
  type IPlatformMigrationItemStep,
} from "../../types";
import { stepMetaFor, type TablerIcon } from "./step-labels";

interface StepTimelineProps {
  item: IPlatformMigrationItem;
}

const fmt = (iso?: string | null) =>
  iso ? dayjs(iso).format("DD/MM HH:mm:ss") : "—";

type TrailTone = "primary" | "success" | "warning" | "error" | "default";

interface TrailNode {
  key: string;
  label: string;
  tone: TrailTone;
  Icon: TablerIcon;
  time: string;
  tag?: string;
  message?: string | null;
  percent?: number | null;
}

/**
 * Trilha de checkpoints de um dispositivo: cada etapa reportada é um ponto na
 * linha (log append-only). Enquanto o item não termina, a última etapa
 * reportada é a corrente; ao terminar, um checkpoint final carrega o resultado.
 */
const StepTimeline: FC<StepTimelineProps> = ({ item }) => {
  const { theme } = useTheme();

  const steps = useMemo<IPlatformMigrationItemStep[]>(
    () => item.steps ?? [],
    [item.steps],
  );

  const failed = item.itemState === PlatformMigrationItemState.failed;
  const success = item.itemState === PlatformMigrationItemState.success;

  const nodes = useMemo<TrailNode[]>(() => {
    const running = !failed && !success;

    const list: TrailNode[] = steps.map((step, index) => {
      const meta = stepMetaFor(step.step);
      const isCurrent = running && index === steps.length - 1;

      return {
        key: `${step.at}-${index}`,
        label: meta.label,
        tone: meta.tone as TrailTone,
        Icon: meta.Icon,
        tag: isCurrent ? "Em execução" : undefined,
        time: fmt(step.at),
        message: step.message,
        percent: step.percent,
      };
    });

    if (failed) {
      list.push({
        key: "failed",
        label: "Falhou",
        tone: "error",
        Icon: IconAlertTriangle,
        tag: `${item.attempts} tentativa${item.attempts === 1 ? "" : "s"}`,
        time: fmt(item.completedAt ?? item.lastStepAt ?? item.updatedAt),
        message: item.errorMessage,
      });
    }

    if (success) {
      list.push({
        key: "success",
        label: "Concluído",
        tone: "success",
        Icon: IconCircleCheck,
        time: fmt(item.completedAt),
      });
    }

    return list;
  }, [steps, failed, success, item]);

  const toneColor = (tone: TrailTone) => {
    switch (tone) {
      case "primary":
        return theme.decoration.main;
      case "success":
        return theme.text.success ?? theme.decoration.main;
      case "warning":
        return theme.text.warning ?? theme.decoration.main;
      case "error":
        return theme.text.error ?? theme.decoration.main;
      default:
        return theme.text.opacity ?? theme.text.primary;
    }
  };

  const milestones = [
    { label: "Notificado", at: item.notifiedAt },
    { label: "Última tentativa", at: item.lastAttemptAt },
    { label: "Última etapa", at: item.lastStepAt },
    { label: "Finalizado", at: item.completedAt },
  ];

  if (nodes.length === 0) {
    return (
      <p className="py-1 text-sm" style={{ color: theme.text.opacity }}>
        Sem trilha ainda — aguardando o dispositivo reportar as etapas.
      </p>
    );
  }

  return (
    <div>
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {milestones.map((milestone) => (
          <div
            key={milestone.label}
            className="rounded-lg border p-2"
            style={{ borderColor: theme.border.secondary }}
          >
            <div
              className="text-xs font-semibold uppercase tracking-wide"
              style={{ color: theme.text.opacity }}
            >
              {milestone.label}
            </div>
            <div className="mt-0.5 text-sm font-semibold">
              {fmt(milestone.at)}
            </div>
          </div>
        ))}
      </div>

      <StepsTimeline
        steps={nodes.map((node) => {
          const color = toneColor(node.tone);
          const showPercent = typeof node.percent === "number";

          return {
            Icon: node.Icon,
            color,
            datetime: node.time,
            step: (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{node.label}</span>
                {node.tag && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                    style={{ color, borderColor: color, border: "1px solid" }}
                  >
                    {node.tag}
                  </span>
                )}
              </div>
            ),
            description: (showPercent || node.message) && (
              <>
                {showPercent && (
                  <div className="max-w-55">
                    <ProgressBar
                      value={node.percent ?? 0}
                      status={node.tone}
                      animated={(node.percent ?? 0) < 100}
                      height={7}
                    />
                    <span>{node.percent}%</span>
                  </div>
                )}
                {node.message && (
                  <div
                    className="wrap-break-word"
                    style={{
                      color:
                        node.tone === "error"
                          ? (theme.text.error ?? theme.decoration.main)
                          : theme.text.opacity,
                    }}
                  >
                    {node.message}
                  </div>
                )}
              </>
            ),
          };
        })}
      />
    </div>
  );
};

export { StepTimeline };
