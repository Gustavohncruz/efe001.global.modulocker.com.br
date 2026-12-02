import type { FC, ReactNode } from 'react'
import dayjs from 'dayjs'
import {
  FieldCard,
  ModalContainer,
  SectionTitle,
  SkeletonBlock,
  StatusBadge
} from '@/components/common'
import { useTheme } from '@/theme'
import type { IOcrCapture, IOcrParams } from '../../types'
import {
  CONFIDENCE_LABELS,
  CONFIDENCE_TONES,
  OUTCOME_LABELS,
  READING_MODE_LABELS,
  TIMING_LABELS,
  formatDecimal,
  formatTiming
} from '../helpers'

interface CaptureDetailProps {
  capture: IOcrCapture | null
  imageUrl?: string
  onClose: () => void
}

const PARAM_LABELS: { key: keyof IOcrParams; label: string }[] = [
  { key: 'detectMaxSide', label: 'Lado máx. detecção' },
  { key: 'recHeight', label: 'Altura reconhecimento' },
  { key: 'recMaxWidth', label: 'Largura máx. reconhecimento' },
  { key: 'detectThreshold', label: 'Limiar detecção' },
  { key: 'minBoxArea', label: 'Área mín. caixa' },
  { key: 'boxPadRatio', label: 'Margem da caixa' },
  { key: 'boxPadRatioX', label: 'Margem horizontal da caixa' },
  { key: 'lineMergeRatio', label: 'Fusão de linhas' },
  { key: 'minLineConfidence', label: 'Confiança mín. da linha' }
]

const Section: FC<{ title: string; children: ReactNode }> = ({
  title,
  children
}) => {
  return (
    <div className="flex flex-col gap-3">
      <SectionTitle title={title} />
      {children}
    </div>
  )
}

const CaptureDetail: FC<CaptureDetailProps> = ({
  capture,
  imageUrl,
  onClose
}) => {
  const { theme } = useTheme()

  if (!capture) return null

  const metadata = capture.metadata
  const decision = metadata?.decision
  const image = metadata?.image
  const outcome = metadata?.outcome
  const quality = metadata?.imageQuality
  const read = metadata?.ocr
  const chosen =
    outcome?.position != null ? decision?.candidates?.[outcome.position] : null
  const rowStyle = {
    backgroundColor: theme.background.primary,
    borderColor: theme.border.secondary
  }

  return (
    <ModalContainer
      title="Detalhe da captura"
      open={!!capture}
      size="2xl"
      onClose={onClose}
    >
      <div className="flex flex-col gap-6 text-left">
        <div
          className="flex max-h-[60vh] items-center justify-center overflow-hidden rounded-xl"
          style={{ backgroundColor: theme.background.secondary }}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={`Captura ${capture.captureId}`}
              className="max-h-[60vh] w-full object-contain"
            />
          ) : (
            <SkeletonBlock className="h-40 w-full" />
          )}
        </div>

        <Section title="Leitura">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <FieldCard label="Texto lido" value={capture.text || '-'} />
            <FieldCard
              label="Resultado"
              value={
                <StatusBadge tone={capture.matched ? 'success' : 'error'} dot>
                  {capture.matched ? 'Encontrado' : 'Não encontrado'}
                </StatusBadge>
              }
            />
            <FieldCard
              label="Modo de leitura"
              value={
                READING_MODE_LABELS[capture.readingMode] ?? capture.readingMode
              }
            />
            <FieldCard
              label="Capturado em"
              value={
                capture.capturedAt
                  ? dayjs(capture.capturedAt).format('DD/MM/YYYY HH:mm:ss')
                  : '-'
              }
            />
            <FieldCard
              label="Versão do app"
              value={metadata?.appVersion || '-'}
            />
            <FieldCard
              label="Imagem"
              value={
                image
                  ? `${image.width}×${image.height} · rotação ${image.rotateCw}° · ${image.mirror ? 'espelhada' : 'sem espelho'}`
                  : '-'
              }
            />
            <FieldCard
              label="Modelo detector"
              value={metadata?.models?.detector || '-'}
            />
            <FieldCard
              label="Modelo reconhecedor"
              value={metadata?.models?.recognizer || '-'}
            />
          </div>
        </Section>

        <Section title="Resultado do operador">
          {outcome ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <FieldCard
                label="Ação"
                value={OUTCOME_LABELS[outcome.action] ?? outcome.action}
              />
              <FieldCard
                label="Posição escolhida"
                value={
                  outcome.position == null
                    ? '-'
                    : `${outcome.position + 1}º da lista`
                }
              />
              <FieldCard
                label="Morador escolhido"
                value={
                  chosen
                    ? `${chosen.residentName} · ${chosen.unitDisplay}`
                    : '-'
                }
              />
              <FieldCard
                label="Tempo de decisão"
                value={formatTiming(outcome.decisionMs)}
              />
            </div>
          ) : (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              Não informado pelo aparelho.
            </span>
          )}
        </Section>

        <Section title="Leitura e foto">
          {read || quality ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              <FieldCard
                label="Marcador"
                value={read ? (read.markerFound ? 'Achado' : 'Ausente') : '-'}
              />
              <FieldCard
                label="Caixas lidas"
                value={
                  read ? `${read.boxesRead} de ${read.boxesDetected}` : '-'
                }
              />
              <FieldCard
                label="Linhas descartadas"
                value={read ? String(read.rejectedLines?.length ?? 0) : '-'}
              />
              <FieldCard
                label="Nitidez"
                value={quality ? formatDecimal(quality.sharpness, 0) : '-'}
              />
              <FieldCard
                label="Brilho"
                value={quality ? formatDecimal(quality.brightness, 0) : '-'}
              />
              <FieldCard
                label="Contraste"
                value={quality ? formatDecimal(quality.contrast, 0) : '-'}
              />
            </div>
          ) : (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              Não informado pelo aparelho.
            </span>
          )}
        </Section>

        <Section title="Linhas lidas">
          {metadata?.lines?.length ? (
            <div className="flex flex-col gap-2">
              {metadata.lines.map((line, index) => (
                <div
                  key={`${index}-${line.text}`}
                  data-testid="ocr-line"
                  className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm"
                  style={rowStyle}
                >
                  <span
                    className="break-words"
                    style={{ color: theme.text.primary }}
                  >
                    {line.text || '-'}
                  </span>
                  <span
                    className="shrink-0 font-mono text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    {formatDecimal(line.confidence, 2)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              Nenhuma linha lida.
            </span>
          )}
        </Section>

        <Section title="Tempos por fase">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {TIMING_LABELS.map(({ key, label }) => (
              <FieldCard
                key={key}
                label={label}
                value={formatTiming(metadata?.timingsMs?.[key])}
              />
            ))}
          </div>
        </Section>

        <Section title="Decisão">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <FieldCard
              label="Confiança"
              value={
                decision ? (
                  <StatusBadge
                    tone={CONFIDENCE_TONES[decision.confidence] ?? 'default'}
                  >
                    {CONFIDENCE_LABELS[decision.confidence] ??
                      decision.confidence}
                  </StatusBadge>
                ) : (
                  '-'
                )
              }
            />
            <FieldCard
              label="Unidade resolvida"
              value={decision ? (decision.unitResolved ? 'Sim' : 'Não') : '-'}
            />
            <FieldCard
              label="Unidade (tipos)"
              value={decision?.unit?.kinds?.join(' · ') || '-'}
            />
            <FieldCard
              label="Unidade (valores)"
              value={decision?.unit?.values?.join(' · ') || '-'}
            />
            <FieldCard
              label="Margem"
              value={
                decision?.margin == null
                  ? '-'
                  : formatDecimal(decision.margin, 2)
              }
            />
          </div>

          <span
            className="text-xs font-semibold tracking-wide uppercase"
            style={{ color: theme.text.opacity }}
          >
            Candidatos
          </span>
          {decision?.candidates?.length ? (
            <div className="flex flex-col gap-2">
              {decision.candidates.map((candidate) => (
                <div
                  key={`${candidate.residentId}-${candidate.unitId}`}
                  data-testid="ocr-candidate"
                  className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm"
                  style={rowStyle}
                >
                  <div className="flex min-w-0 flex-col">
                    <span
                      className="truncate font-semibold"
                      style={{ color: theme.text.primary }}
                    >
                      {candidate.residentName || '-'}
                    </span>
                    <span
                      className="truncate text-xs"
                      style={{ color: theme.text.opacity }}
                    >
                      {candidate.unitDisplay || '-'}
                    </span>
                  </div>
                  <span
                    className="shrink-0 font-mono text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    {formatDecimal(candidate.score, 2)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              Nenhum candidato.
            </span>
          )}
        </Section>

        <Section title="Parâmetros">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {PARAM_LABELS.map(({ key, label }) => (
              <FieldCard
                key={key}
                label={label}
                value={
                  metadata?.params?.[key] != null
                    ? String(metadata.params[key])
                    : '-'
                }
              />
            ))}
          </div>
        </Section>
      </div>
    </ModalContainer>
  )
}

export { CaptureDetail }
