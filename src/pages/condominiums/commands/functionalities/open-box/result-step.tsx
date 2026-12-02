import type { FC } from 'react'
import {
  IconCheck,
  IconLoader2,
  IconLockOpen,
  IconX
} from '@tabler/icons-react'
import { StatusBadge, type StatTone } from '@/components/common'
import { FormTitle } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { formatDateTime } from '@/pages/condominiums/helpers'
import { useTheme } from '@/theme'
import type { IOpenBoxStatusResponse, OpenBoxOutcome } from '../../types'

interface ResultStepProps {
  serialNumber: string
  tag: number
  managerName: string
  outcome: OpenBoxOutcome
  status?: IOpenBoxStatusResponse
  onRestart: () => void
}

interface OutcomeView {
  tone: StatTone
  title: string
  text: string
  label: string
}

const outcomeView = (outcome: OpenBoxOutcome, tag: number): OutcomeView => {
  switch (outcome) {
    case 'opening':
      return {
        tone: 'primary',
        title: `Abrindo o box ${tag}…`,
        text: 'Consultando o equipamento a cada 2 s, por até 30 s.',
        label: 'em andamento'
      }
    case 'opened':
      return {
        tone: 'success',
        title: `Box ${tag} aberto`,
        text: 'O equipamento confirmou a abertura. Nenhum evento de violação foi gerado.',
        label: 'Aberto'
      }
    case 'failed':
      return {
        tone: 'error',
        title: `Box ${tag} não abriu`,
        text: 'O comando chegou, mas a trava não confirmou a abertura em 5 s. Verifique o box no local antes de tentar de novo.',
        label: 'Não abriu'
      }
    case 'rejected':
      return {
        tone: 'error',
        title: `Box ${tag} não abriu`,
        text: 'O equipamento não aceitou o comando de abertura. Verifique o equipamento antes de tentar de novo.',
        label: 'Não abriu'
      }
    case 'refused':
      return {
        tone: 'error',
        title: 'Abertura recusada',
        text: `O equipamento informou que o box ${tag} tem encomenda. Escolha outro box.`,
        label: 'Recusado'
      }
    case 'timeout':
      return {
        tone: 'error',
        title: 'Equipamento sem resposta',
        text: 'O equipamento não respondeu em 30 s. O token já foi usado; para tentar de novo, peça um novo token.',
        label: 'Sem resposta'
      }
  }
}

const ResultStep: FC<ResultStepProps> = ({
  serialNumber,
  tag,
  managerName,
  outcome,
  status,
  onRestart
}) => {
  const { theme } = useTheme()
  const view = outcomeView(outcome, tag)

  const icon =
    outcome === 'opening' ? (
      <IconLoader2 size={14} className="animate-spin" />
    ) : outcome === 'opened' ? (
      <IconCheck size={14} />
    ) : (
      <IconX size={14} />
    )

  const rows = [
    { label: 'Equipamento', value: serialNumber, mono: true },
    { label: 'Box', value: String(tag) },
    { label: 'Operador', value: status?.operatorName || '-' },
    { label: 'Autorizado por', value: status?.managerName || managerName },
    { label: 'Desfecho', value: view.label },
    {
      label: 'Horário',
      value: formatDateTime(
        outcome === 'opening' ? null : (status?.openedAt ?? status?.updatedAt)
      )
    },
    {
      label: 'Registro',
      value: 'evento OPEN_BY_PANEL e trilha no audit-log'
    }
  ]

  return (
    <FormWrapper
      initialValues={{}}
      onSubmit={onRestart}
      onConfirm={onRestart}
      confirmLabel="Abrir outro box"
      confirmDisabled={outcome === 'opening'}
    >
      <FormTitle
        title={`Abertura do box ${tag}`}
        icon={<IconLockOpen size={20} />}
      />

      <div className="flex flex-col items-start gap-2">
        <StatusBadge tone={view.tone} icon={icon}>
          {view.title}
        </StatusBadge>
        <span
          className="text-sm"
          style={{
            color:
              outcome === 'opening' ? theme.text.opacity : theme.text.primary
          }}
        >
          {view.text}
        </span>
      </div>

      <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
        {rows.map(({ label, value, mono }) => (
          <div key={label} className="contents">
            <dt style={{ color: theme.text.opacity }}>{label}</dt>
            <dd
              className={mono ? 'font-mono' : undefined}
              style={{ color: theme.text.primary }}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </FormWrapper>
  )
}

export { ResultStep }
