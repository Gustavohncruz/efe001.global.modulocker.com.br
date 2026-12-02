import { useMemo, type FC, type ReactNode } from "react";
import dayjs from "dayjs";
import {
  IconAlertTriangle,
  IconArrowUpRight,
  IconCalendarEvent,
  IconChecks,
  IconMailOpened,
  IconRefreshAlert,
  IconSend,
} from "@tabler/icons-react";
import {
  CodeValue,
  EmptyState,
  StatusBadge,
  StepsTimeline,
  TdItem,
} from "@/components/common";
import { useTheme, withAlpha } from "@/theme";
import { formatPhone } from "@/utils";
import type { IWppMessageDetail, IWppTrailAttempt } from "../../../types";
import { buildTrailTimeline } from "./timeline-events";
import {
  errorText,
  formatterLabel,
  internalStatusLabel,
  messageStatus,
  sourceLabel,
} from "../../components";

const formatDate = (value?: string | null) =>
  value ? dayjs(value).format("DD/MM/YYYY HH:mm:ss") : "-";

const formatShortDate = (value?: string | null) =>
  value ? dayjs(value).format("DD/MM · HH:mm:ss") : "-";

/** Bloco padrão das seções do detalhe. */
export const Container: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = "",
}) => {
  const { theme } = useTheme();

  return (
    <div
      className={`rounded-xl border p-4 text-left ${className}`}
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary,
      }}
    >
      {children}
    </div>
  );
};

export const SectionTitle: FC<{ icon?: ReactNode; children: ReactNode }> = ({
  icon,
  children,
}) => {
  const { theme } = useTheme();

  return (
    <div
      className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide"
      style={{ color: theme.text.opacity }}
    >
      {icon}
      {children}
    </div>
  );
};

const Recipient = ({ to, senderFrom }: { to: string; senderFrom?: string }) => {
  const { theme } = useTheme();

  return (
    <div className="flex flex-col">
      <span className="text-md font-semibold">{formatPhone(to)}</span>
      <span className="text-xs" style={{ color: theme.text.secondary }}>
        {senderFrom ? `via ${formatPhone(senderFrom)}` : "sem número de saída"}
      </span>
    </div>
  );
};

const LabelWithHint = ({ label, hint }: { label: string; hint: string }) => {
  const { theme } = useTheme();

  return (
    <div className="flex flex-col">
      <span className="text-md uppercase">{label}</span>
      <span
        className="text-xs uppercase"
        style={{ color: theme.text.secondary }}
      >
        {hint}
      </span>
    </div>
  );
};

/**
 * Cabeçalho: identificação da mensagem (quem recebeu, o que foi enviado, em
 * que estado está) mais a régua de marcadores com as datas conhecidas.
 */
export const MessageHeader = ({ message }: { message: IWppMessageDetail }) => {
  const { theme } = useTheme();

  const { Icon: StatusIcon, ...status } = messageStatus(message);
  const erro = errorText(message.lastErrorCode, message.lastErrorFamily);

  return (
    <Container>
      <div className="grid grid-cols-12 gap-3">
        <TdItem
          attribute="Destinatário"
          value={<Recipient to={message.to} senderFrom={message.senderFrom} />}
          colProps="col-span-12 sm:col-span-6 md:col-span-3"
        />
        <TdItem
          attribute="Tipo"
          value={
            <LabelWithHint
              label={formatterLabel(message.formatter)}
              hint={message.templateId ?? "sem template"}
            />
          }
          colProps="col-span-6 md:col-span-3"
        />
        <TdItem
          attribute="Origem"
          value={
            <LabelWithHint
              label={sourceLabel(message.source)}
              hint={internalStatusLabel(message.internalStatus)}
            />
          }
          colProps="col-span-6 md:col-span-2"
        />
        <TdItem
          attribute="Status"
          value={
            <StatusBadge tone={status.tone} icon={<StatusIcon size={14} />}>
              {status.label}
            </StatusBadge>
          }
          colProps="col-span-6 md:col-span-2"
        />
        <TdItem
          attribute="Tentativas"
          value={`${message.attemptCount}${
            message.resent ? " (com reenvio)" : ""
          }`}
          colProps="col-span-6 md:col-span-2"
        />
      </div>

      <div
        className="mt-4 flex flex-wrap gap-2 border-t pt-4"
        style={{ borderColor: theme.border.secondary }}
      >
        <StatusBadge icon={<IconCalendarEvent size={14} />}>
          Enviada {formatShortDate(message.messageCreatedAt)}
        </StatusBadge>
        <StatusBadge
          tone={message.deliveredAt ? "primary" : "default"}
          icon={<IconChecks size={14} />}
        >
          {message.deliveredAt
            ? `Entregue ${formatShortDate(message.deliveredAt)}`
            : "Não entregue"}
        </StatusBadge>
        <StatusBadge
          tone={message.readAt ? "success" : "default"}
          icon={<IconMailOpened size={14} />}
        >
          {message.readAt
            ? `Lida ${formatShortDate(message.readAt)}`
            : "Não lida"}
        </StatusBadge>
        <StatusBadge icon={<IconArrowUpRight size={14} />}>
          1º envio {formatShortDate(message.firstSentAt)}
        </StatusBadge>
        {erro && (
          <StatusBadge tone="error" icon={<IconAlertTriangle size={14} />}>
            {erro}
          </StatusBadge>
        )}
      </div>

      {message.errorDescription && (
        <div
          className="mt-3 flex items-center gap-1.5 text-sm"
          style={{ color: theme.text.error }}
        >
          <IconAlertTriangle size={14} />
          {message.errorDescription}
        </div>
      )}
    </Container>
  );
};

/**
 * Linha do tempo consolidada do rastro: os marcos de todas as tentativas em
 * ordem cronológica. A projeção não guarda os webhooks crus, então cada
 * tentativa contribui com os agregados que conhece.
 */
export const MessageTimeline = ({ trail }: { trail: IWppTrailAttempt[] }) => {
  const { theme } = useTheme();

  const events = useMemo(() => buildTrailTimeline(trail), [trail]);

  if (!events.length) {
    return <EmptyState message="Sem histórico disponível" />;
  }

  return (
    <div className="mt-4">
      <StepsTimeline
        steps={events.map((event) => {
          const isError = event.tone === "error";
          const color = isError ? theme.text.error : theme.text.success;

          return {
            Icon: isError ? IconAlertTriangle : undefined,
            color,
            datetime: formatShortDate(event.at),
            description: event.description,
            step: (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-semibold"
                  style={{ color: isError ? color : theme.text.primary }}
                >
                  {event.title}
                </span>
                <span className="text-xs" style={{ color: theme.text.opacity }}>
                  tentativa {event.attempt}
                </span>
              </div>
            ),
          };
        })}
      />
    </div>
  );
};

/**
 * Uma tentativa do rastro. Os "marcos" são os agregados que a projeção guarda
 * por tentativa (não há lista de webhooks crus): aceite no POST, primeiro e
 * último callback, entrega e leitura.
 */
const AttemptCard = ({ attempt }: { attempt: IWppTrailAttempt }) => {
  const { theme } = useTheme();

  const { Icon: StatusIcon, ...status } = messageStatus({
    effectiveStatus: attempt.effectiveStatus ?? undefined,
    internalStatus: attempt.acceptedByTwilio ? "SENT" : "SEND_ERROR",
  });

  const erro = errorText(attempt.errorCode, attempt.errorFamily);

  const marcos = [
    { label: "Criada", value: attempt.createdAt },
    { label: "Primeiro callback", value: attempt.firstHookAt },
    { label: "Entregue", value: attempt.deliveredAt },
    { label: "Lida", value: attempt.readAt },
    { label: "Último callback", value: attempt.lastHookAt },
  ].filter((marco) => marco.value);

  return (
    <div
      className="rounded-xl border p-3 text-left"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">
          Tentativa {attempt.attemptNumber}
          {attempt.attemptNumber > 1 && " (reenvio)"}
        </span>
        <StatusBadge tone={status.tone} icon={<StatusIcon size={14} />}>
          {status.label}
        </StatusBadge>
        <StatusBadge
          tone={attempt.acceptedByTwilio ? "success" : "error"}
          icon={
            attempt.acceptedByTwilio ? (
              <IconSend size={14} />
            ) : (
              <IconAlertTriangle size={14} />
            )
          }
        >
          {attempt.acceptedByTwilio
            ? "Aceita pela Twilio"
            : "Rejeitada no envio"}
        </StatusBadge>
        {attempt.statusSource === "RECONCILED" && (
          <StatusBadge tone="warning" icon={<IconRefreshAlert size={14} />}>
            Reconciliada (callback perdido)
          </StatusBadge>
        )}
      </div>

      <div className="mt-3 grid grid-cols-12 gap-3">
        {marcos.map((marco) => (
          <TdItem
            key={marco.label}
            attribute={marco.label}
            value={formatDate(marco.value)}
            colProps="col-span-6 md:col-span-4"
          />
        ))}
        <TdItem
          attribute="Callbacks"
          value={String(attempt.hookCount)}
          colProps="col-span-6 md:col-span-4"
        />
        {attempt.from && (
          <TdItem
            attribute="Número de saída"
            value={formatPhone(attempt.from)}
            colProps="col-span-6 md:col-span-4"
          />
        )}
        {attempt.twilioSid && (
          <TdItem
            attribute="SID Twilio"
            value={<CodeValue valueType="copy">{attempt.twilioSid}</CodeValue>}
            colProps="col-span-12 md:col-span-8"
          />
        )}
      </div>

      {erro && (
        <div
          className="mt-3 flex flex-col gap-0.5 rounded-lg px-3 py-2"
          style={{
            border: `1px solid ${withAlpha(theme.text.error, 0.4)}`,
            backgroundColor: withAlpha(theme.text.error, 0.1),
            color: theme.text.error,
          }}
        >
          <span className="text-sm font-semibold">{erro}</span>
          {attempt.errorDescription && (
            <span className="text-xs">{attempt.errorDescription}</span>
          )}
        </div>
      )}
    </div>
  );
};

export const MessageAttempts = ({ trail }: { trail: IWppTrailAttempt[] }) => {
  if (!trail?.length) {
    return <EmptyState message="Nenhuma tentativa registrada" />;
  }

  return (
    <div className="mt-4 flex flex-col gap-3">
      {trail.map((attempt) => (
        <AttemptCard key={attempt.attemptNumber} attempt={attempt} />
      ))}
    </div>
  );
};

/** Identificadores de correlação: o que amarra a mensagem à origem dela. */
export const MessageLinks = ({ message }: { message: IWppMessageDetail }) => {
  const links = useMemo(
    () =>
      [
        { label: "ID da mensagem", value: message.messageId },
        { label: "Entrega (ews006)", value: message.deliveryId },
        { label: "Transação (legado)", value: message.transactionId },
        { label: "Condomínio", value: message.condoId },
        { label: "Unidade", value: message.unitId },
        { label: "Código da operação", value: message.operationCode },
        { label: "Correlação", value: message.correlationSource },
        { label: "Template", value: message.templateId },
      ].filter((link) => !!link.value),
    [message],
  );

  return (
    <div className="mt-4 grid grid-cols-12 gap-3">
      {links.map((link) => (
        <TdItem
          key={link.label}
          attribute={link.label}
          value={<CodeValue valueType="copy">{link.value as string}</CodeValue>}
          colProps="col-span-12 sm:col-span-6 md:col-span-4"
        />
      ))}
      <TdItem
        attribute="Projetada em"
        value={formatDate(message.projectedAt)}
        colProps="col-span-12 sm:col-span-6 md:col-span-4"
      />
    </div>
  );
};
