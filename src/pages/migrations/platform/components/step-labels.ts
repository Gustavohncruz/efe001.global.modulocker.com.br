import {
  IconAdjustments,
  IconAlertTriangle,
  IconArrowBackUp,
  IconArrowsExchange,
  IconBell,
  IconCircleCheck,
  IconCircleDot,
  IconCloudUpload,
  IconCpu,
  IconDatabase,
  IconDownload,
  IconFileCheck,
  IconPlayerPlay,
  IconPlugConnected,
  type IconProps
} from '@tabler/icons-react'
import type { ForwardRefExoticComponent, RefAttributes } from 'react'
import type { StatTone } from '@/components/common'

export type TablerIcon = ForwardRefExoticComponent<
  IconProps & RefAttributes<SVGSVGElement>
>

interface StepMeta {
  label: string
  Icon: TablerIcon
  tone: StatTone
}

// Rótulo/ícone/tom por etapa reportada pelo dispositivo. A coluna é texto livre
// no backend de propósito (as etapas são produzidas por três aplicações
// diferentes) — aqui é só exibição, com fallback para o valor cru.
export const STEP_META: Record<string, StepMeta> = {
  // Preparação do tablet legado
  received: { label: 'Comando recebido', Icon: IconBell, tone: 'primary' },
  'backup-ok': {
    label: 'Backup do banco concluído',
    Icon: IconDatabase,
    tone: 'primary'
  },
  'apk-copy-ok': {
    label: 'Cópia do APK legado guardada',
    Icon: IconFileCheck,
    tone: 'primary'
  },
  'upload-ok': {
    label: 'Backup enviado ao servidor',
    Icon: IconCloudUpload,
    tone: 'primary'
  },
  'conf-ok': {
    label: 'Configuração do EVO aplicada',
    Icon: IconAdjustments,
    tone: 'primary'
  },
  download: { label: 'Baixando o novo app', Icon: IconDownload, tone: 'primary' },
  installing: {
    label: 'Instalação disparada',
    Icon: IconCpu,
    tone: 'warning'
  },

  // Primeiro boot do EVO pós-migração
  'evo-boot': {
    label: 'Novo app iniciou',
    Icon: IconPlayerPlay,
    tone: 'primary'
  },
  'evo-backup': {
    label: 'Backup pré-migração',
    Icon: IconDatabase,
    tone: 'primary'
  },
  'evo-backup-ok': {
    label: 'Backup pré-migração concluído',
    Icon: IconCircleCheck,
    tone: 'success'
  },
  'evo-backup-fail': {
    label: 'Falha no backup pré-migração',
    Icon: IconAlertTriangle,
    tone: 'error'
  },
  'legacy-import': {
    label: 'Importando dados do app legado',
    Icon: IconArrowsExchange,
    tone: 'primary'
  },
  'legacy-import-ok': {
    label: 'Dados importados',
    Icon: IconCircleCheck,
    tone: 'success'
  },
  'legacy-import-fail': {
    label: 'Falha ao importar dados',
    Icon: IconAlertTriangle,
    tone: 'error'
  },
  'evo-migration-done': {
    label: 'Migração concluída',
    Icon: IconCircleCheck,
    tone: 'success'
  },

  // Barramento e inventário
  'bus-validation': {
    label: 'Validando o barramento',
    Icon: IconPlugConnected,
    tone: 'primary'
  },
  'bus-validation-ok': {
    label: 'Barramento validado',
    Icon: IconCircleCheck,
    tone: 'success'
  },
  'bus-validation-fail': {
    label: 'Falha ao validar o barramento',
    Icon: IconAlertTriangle,
    tone: 'error'
  },
  'inventory-send': {
    label: 'Enviando inventário de hardware',
    Icon: IconCloudUpload,
    tone: 'primary'
  },
  'inventory-send-ok': {
    label: 'Inventário enviado',
    Icon: IconCircleCheck,
    tone: 'success'
  },
  'inventory-send-fail': {
    label: 'Falha ao enviar inventário',
    Icon: IconAlertTriangle,
    tone: 'error'
  },

  // Rollback para a plataforma legada
  rollback: {
    label: 'Rollback iniciado',
    Icon: IconArrowBackUp,
    tone: 'warning'
  },
  'rollback-refused': {
    label: 'Rollback recusado',
    Icon: IconAlertTriangle,
    tone: 'error'
  },
  'rollback-restore-ok': {
    label: 'Dados legados restaurados',
    Icon: IconCircleCheck,
    tone: 'success'
  },
  'rollback-restore-fail': {
    label: 'Falha ao restaurar dados legados',
    Icon: IconAlertTriangle,
    tone: 'error'
  },
  'rollback-install': {
    label: 'Instalando o app legado',
    Icon: IconCpu,
    tone: 'warning'
  },
  'rollback-install-fail': {
    label: 'Falha ao instalar o app legado',
    Icon: IconAlertTriangle,
    tone: 'error'
  }
}

export const stepMetaFor = (step: string): StepMeta =>
  STEP_META[step] ?? { label: step, Icon: IconCircleDot, tone: 'default' }

export const platformMigrationStepLabel = (step?: string | null): string =>
  step ? stepMetaFor(step).label : '—'
