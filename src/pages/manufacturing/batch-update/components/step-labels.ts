import {
  IconAlertTriangle,
  IconBell,
  IconCircleCheck,
  IconCpu,
  IconDownload,
  IconDownloadOff,
  IconFileCheck,
  type IconProps
} from '@tabler/icons-react'
import type { ForwardRefExoticComponent, RefAttributes } from 'react'
import type { StatTone } from '@/components/common'

type TablerIcon = ForwardRefExoticComponent<
  IconProps & RefAttributes<SVGSVGElement>
>

interface StepMeta {
  label: string
  Icon: TablerIcon
  tone: StatTone
}

// Rótulo/ícone/tom por etapa reportada pelo device.
export const STEP_META: Record<string, StepMeta> = {
  NOTIFIED: { label: 'Notificado', Icon: IconBell, tone: 'primary' },
  DOWNLOADING: { label: 'Baixando firmware', Icon: IconDownload, tone: 'primary' },
  DOWNLOADED: {
    label: 'Download concluído',
    Icon: IconFileCheck,
    tone: 'primary'
  },
  VERIFYING: { label: 'Verificando pacote', Icon: IconFileCheck, tone: 'primary' },
  INSTALLING: { label: 'Gravando na placa', Icon: IconCpu, tone: 'warning' },
  APPLIED: {
    label: 'Aplicado / versão confirmada',
    Icon: IconCircleCheck,
    tone: 'success'
  },
  FAILED: { label: 'Falhou', Icon: IconAlertTriangle, tone: 'error' },
  STARTED: { label: 'Iniciado', Icon: IconBell, tone: 'primary' },
  DOWNLOAD_START: {
    label: 'Início do download',
    Icon: IconDownload,
    tone: 'primary'
  },
  DOWNLOAD_PROGRESS: {
    label: 'Baixando firmware',
    Icon: IconDownload,
    tone: 'primary'
  },
  DOWNLOAD_FINISHED: {
    label: 'Download concluído',
    Icon: IconFileCheck,
    tone: 'primary'
  },
  CHECKSUM_VERIFIED_OK: {
    label: 'Checksum verificado',
    Icon: IconFileCheck,
    tone: 'primary'
  },
  START_INSTALL: { label: 'Gravando na placa', Icon: IconCpu, tone: 'warning' },
  WILL_REBOOT: { label: 'Reiniciando', Icon: IconCpu, tone: 'warning' },
  CONFIRMATION_TIMEOUT: {
    label: 'Sem confirmação pós-boot',
    Icon: IconAlertTriangle,
    tone: 'error'
  }
}

export const stepMetaFor = (step: string): StepMeta =>
  STEP_META[step] ?? { label: step, Icon: IconDownloadOff, tone: 'default' }

// Rótulo curto da etapa corrente (usado nas pílulas da tabela de alvos).
const CURRENT_STEP_LABEL: Record<string, string> = {
  NOTIFIED: 'Notificado',
  DOWNLOADING: 'Baixando',
  DOWNLOADED: 'Baixado',
  VERIFYING: 'Verificando',
  INSTALLING: 'Gravando',
  APPLIED: 'Aplicado',
  FAILED: 'Falhou',
  STARTED: 'Iniciado',
  DOWNLOAD_START: 'Baixando',
  DOWNLOAD_PROGRESS: 'Baixando',
  DOWNLOAD_FINISHED: 'Baixado',
  CHECKSUM_VERIFIED_OK: 'Verificado',
  START_INSTALL: 'Gravando',
  WILL_REBOOT: 'Reiniciando',
  CONFIRMATION_TIMEOUT: 'Sem confirmação'
}

export const currentStepLabel = (
  currentStep: string | null,
  notified: boolean
): string =>
  (currentStep && CURRENT_STEP_LABEL[currentStep]) ||
  currentStep ||
  (notified ? 'Notificado' : 'Pendente')
