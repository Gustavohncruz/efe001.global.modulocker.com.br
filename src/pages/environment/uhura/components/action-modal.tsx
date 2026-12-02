/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  EmptyState,
  InfoBanner,
  ModalContainer,
  Segmented,
  SkeletonCard
} from '@/components/common'
import { Input } from '@/components/form'
import type { UhuraRetireMode, UhuraSnapshot } from '@/pages/environment/types'
import { useTheme } from '@/theme'
import {
  UHURA,
  buildSpec,
  confirmState,
  executeAction,
  type ActionOutcome,
  type ParsedAction
} from '../helpers'
import {
  useServicesGetUhuraOutbox,
  useServicesGetUhuraParking,
  useServicesUhuraActions
} from '../services'
import { FieldsGrid } from './fields-grid'

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

interface ActionModalProps {
  parsed: ParsedAction
  snapshot?: UhuraSnapshot
  loadingSnapshot: boolean
  onDone: () => void
}

/**
 * Toda ação do barramento passa por aqui: o resumo com os números de agora, o
 * motivo obrigatório (e o nome da fila, quando é para apagar) e a frase que
 * vai para o log. Confirmada, a mesma janela mostra o que o ews038 devolveu.
 */
const ActionModal: FC<ActionModalProps> = ({
  parsed,
  snapshot,
  loadingSnapshot,
  onDone
}) => {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const req = parsed.ok ? parsed.req : null

  const wantsParking = !!req && req.kind.startsWith('parking-')
  const wantsOutbox = !!req && req.kind.startsWith('outbox-')
  const { parking } = useServicesGetUhuraParking(
    wantsParking ? req.station : undefined,
    req?.domain,
    req?.group
  )
  const { outbox } = useServicesGetUhuraOutbox(
    wantsOutbox ? req.station : undefined
  )
  const { uhuraActions, runningUhuraAction } = useServicesUhuraActions()

  const [reason, setReason] = useState('')
  const [typed, setTyped] = useState('')
  const [mode, setMode] = useState<UhuraRetireMode>('republish')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<ActionOutcome | null>(null)

  const spec = useMemo(
    () =>
      req && snapshot
        ? buildSpec(req, {
            snapshot,
            parking,
            outbox,
            mode,
            now: new Date(snapshot.collectedAt).getTime()
          })
        : null,
    [req, snapshot, parking, outbox, mode]
  )
  const check = confirmState(reason, typed, spec?.typed ?? null)

  const close = () => navigate(spec?.backHref ?? UHURA)

  const confirm = async () => {
    if (!req || !spec || !check.ready) return
    setError(null)
    try {
      setDone(await executeAction(uhuraActions, req, reason.trim(), mode))
      onDone()
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'A station recusou a ação.')
    }
  }

  const body = () => {
    if (!parsed.ok) return <EmptyState message={parsed.message} />
    if (loadingSnapshot && !snapshot) return <SkeletonCard mode="section" />
    if (!spec) return <EmptyState message="Sem retrato do barramento." />

    if (done)
      return (
        <div className="flex flex-col gap-4 text-left">
          <InfoBanner variant="success">{done.title}</InfoBanner>
          <FieldsGrid
            fields={[
              { label: 'Ação', value: spec.audit },
              { label: 'Motivo', value: reason.trim() },
              { label: 'Rota', value: spec.route },
              ...done.facts
            ]}
          />
        </div>
      )

    return (
      <div className="flex flex-col gap-4 text-left">
        <span className="text-sm font-semibold break-all" style={MONO}>
          {spec.target}
        </span>
        <FieldsGrid fields={spec.facts} />
        {spec.notes.map((note) => (
          <InfoBanner key={note} variant={spec.danger ? 'warning' : 'info'}>
            {note}
          </InfoBanner>
        ))}
        {spec.modes && (
          <Segmented<UhuraRetireMode>
            value={mode}
            options={spec.modes.map((option) => ({
              value: option.id,
              label: option.label
            }))}
            onChange={setMode}
          />
        )}
        {spec.modes && (
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {spec.modes.find((option) => option.id === mode)?.sub}
          </span>
        )}
        {spec.typed && (
          <Input
            name="typed"
            label="Para confirmar, digite o nome da fila"
            placeholder={spec.typed}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        )}
        <Input
          name="reason"
          label="Motivo"
          required
          rows={3}
          maxLength={500}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
        <span
          className="text-xs"
          style={{
            color: check.ready ? theme.text.success : theme.text.opacity
          }}
        >
          {check.hint}
        </span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          Vai para o log: {spec.audit}
        </span>
        {error && <InfoBanner variant="error">{error}</InfoBanner>}
      </div>
    )
  }

  return (
    <ModalContainer
      title={
        done?.title ??
        spec?.title ??
        (parsed.ok ? 'Confirmar ação' : 'Ação inválida')
      }
      open
      size="lg"
      onClose={close}
      onConfirm={done ? close : spec ? confirm : undefined}
      confirmText={done ? 'Concluir' : spec?.verb}
      confirmDisabled={!done && !check.ready}
      loading={runningUhuraAction}
    >
      {body()}
    </ModalContainer>
  )
}

export { ActionModal }
