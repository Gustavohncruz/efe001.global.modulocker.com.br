import type { StatTone } from '@/components/common'
import type { FilterOption } from '@/helpers/filters'
import type { Theme } from '@/theme'
import {
  RESIDENT_IMPORT_ITEM_STATUS,
  RESIDENT_IMPORT_STAGE,
  RESIDENT_IMPORT_STATUS,
  type ResidentImportItemStatus,
  type ResidentImportStage,
  type ResidentImportStatus
} from '../types'
import type { PlanRowDestination } from './helpers/plan-rows'

export const IMPORT_STATUS_LABEL: Record<ResidentImportStatus, string> = {
  [RESIDENT_IMPORT_STATUS.Pending]: 'Na fila',
  [RESIDENT_IMPORT_STATUS.Queued]: 'Esperando a vez',
  [RESIDENT_IMPORT_STATUS.Running]: 'Processando',
  [RESIDENT_IMPORT_STATUS.Done]: 'Concluída',
  [RESIDENT_IMPORT_STATUS.Error]: 'Falhou'
}

export const IMPORT_STATUS_TONE: Record<ResidentImportStatus, StatTone> = {
  [RESIDENT_IMPORT_STATUS.Pending]: 'default',
  [RESIDENT_IMPORT_STATUS.Queued]: 'default',
  [RESIDENT_IMPORT_STATUS.Running]: 'primary',
  [RESIDENT_IMPORT_STATUS.Done]: 'success',
  [RESIDENT_IMPORT_STATUS.Error]: 'error'
}

export const ITEM_STATUS_LABEL: Record<ResidentImportItemStatus, string> = {
  [RESIDENT_IMPORT_ITEM_STATUS.Pending]: 'Na fila',
  [RESIDENT_IMPORT_ITEM_STATUS.Running]: 'Processando',
  [RESIDENT_IMPORT_ITEM_STATUS.Created]: 'Criado',
  [RESIDENT_IMPORT_ITEM_STATUS.Updated]: 'Atualizado',
  [RESIDENT_IMPORT_ITEM_STATUS.Failed]: 'Falhou',
  [RESIDENT_IMPORT_ITEM_STATUS.Invited]: 'Convidado'
}

export const ITEM_STATUS_TONE: Record<ResidentImportItemStatus, StatTone> = {
  [RESIDENT_IMPORT_ITEM_STATUS.Pending]: 'default',
  [RESIDENT_IMPORT_ITEM_STATUS.Running]: 'primary',
  [RESIDENT_IMPORT_ITEM_STATUS.Created]: 'success',
  [RESIDENT_IMPORT_ITEM_STATUS.Updated]: 'warning',
  [RESIDENT_IMPORT_ITEM_STATUS.Failed]: 'error',
  [RESIDENT_IMPORT_ITEM_STATUS.Invited]: 'primary'
}

export const ENROLLS_BASE_PATH = '/condominiums/condominiums/resident-enrolls'

export const IMPORTS_BASE_PATH = '/condominiums/condominiums/resident-imports'

export const DESTINATION_LABEL: Record<PlanRowDestination, string> = {
  invite: 'Convidar',
  existing: 'Já cadastrado',
  invited: 'Pendente',
  out: 'Fora'
}

/**
 * @param direct o condomínio cadastra direto; a linha nova é cadastrada, não convidada
 */
export const destinationLabel = (
  destination: PlanRowDestination,
  direct: boolean
) =>
  direct && destination === 'invite'
    ? 'Cadastrar'
    : DESTINATION_LABEL[destination]

export const DESTINATION_TONE: Record<PlanRowDestination, StatTone> = {
  invite: 'default',
  existing: 'default',
  invited: 'default',
  out: 'error'
}

export const WHATSAPP_CONFIRM_CODES = [
  'TELEFONE_FIXO_CONFIRMAR_WHATSAPP',
  'CELULAR_SEM_NONO_DIGITO_CONFIRMAR_WHATSAPP'
]

export const PLAN_CODE_LABEL: Record<string, string> = {
  TELEFONE_AUSENTE: 'sem telefone',
  NENHUM_TELEFONE_VALIDO: 'telefone inválido',
  TELEFONE_SEM_DDD: 'telefone sem DDD',
  TELEFONE_FIXO_CONFIRMAR_WHATSAPP: 'telefone fixo — confirmar WhatsApp',
  CELULAR_SEM_NONO_DIGITO_CONFIRMAR_WHATSAPP:
    'celular sem o nono dígito — confirmar WhatsApp',
  WHATSAPP_CONFIRMADO_OPERADOR: 'WhatsApp confirmado pelo operador',
  MULTIPLOS_TELEFONES_POR_INDIVIDUO: 'mais de um telefone na linha',
  NOME_OBRIGATORIO_AUSENTE: 'sem nome',
  MULTIPLOS_INDIVIDUOS_NO_NOME: 'mais de uma pessoa no nome',
  POSSIVEL_DUPLICIDADE_DESTINATARIO: 'possível duplicata',
  POTENCIAL_DUPLICATA: 'possível duplicata',
  TELEFONE_COMPARTILHADO: 'telefone compartilhado com outra pessoa',
  CAMPO_LOCALIZACAO_OBRIGATORIO_AUSENTE: 'falta um nível da unidade',
  LOCALIZACAO_SEM_IDENTIFICADOR_NUMERICO: 'unidade sem número',
  COLUNA_COMPOSTA_DECOMPONDO_LOCALIZACAO: 'unidade veio em coluna composta',
  BLOCOS_PARALELOS_DETECTADOS: 'planilha com blocos paralelos',
  COLUNAS_EXTRAS_IGNORADAS: 'colunas extras ignoradas'
}

export type StageTone = 'success' | 'running' | 'attention' | 'neutral'

export const STAGE_LABEL: Record<ResidentImportStage, string> = {
  [RESIDENT_IMPORT_STAGE.Queued]: 'Na fila',
  [RESIDENT_IMPORT_STAGE.Reading]: 'Lendo a planilha',
  [RESIDENT_IMPORT_STAGE.SheetChoice]: 'Escolha das abas',
  [RESIDENT_IMPORT_STAGE.Review]: 'Em conferência',
  [RESIDENT_IMPORT_STAGE.Importing]: 'Cadastrando',
  [RESIDENT_IMPORT_STAGE.Done]: 'Concluída',
  [RESIDENT_IMPORT_STAGE.Failed]: 'Falhou',
  [RESIDENT_IMPORT_STAGE.Discarded]: 'Descartada',
  [RESIDENT_IMPORT_STAGE.Canceled]: 'Cancelada'
}

export const STAGE_TONE: Record<ResidentImportStage, StageTone> = {
  [RESIDENT_IMPORT_STAGE.Queued]: 'running',
  [RESIDENT_IMPORT_STAGE.Reading]: 'running',
  [RESIDENT_IMPORT_STAGE.SheetChoice]: 'attention',
  [RESIDENT_IMPORT_STAGE.Review]: 'attention',
  [RESIDENT_IMPORT_STAGE.Importing]: 'running',
  [RESIDENT_IMPORT_STAGE.Done]: 'success',
  [RESIDENT_IMPORT_STAGE.Failed]: 'attention',
  [RESIDENT_IMPORT_STAGE.Discarded]: 'neutral',
  [RESIDENT_IMPORT_STAGE.Canceled]: 'neutral'
}

export const STAGE_HINT: Record<ResidentImportStage, string> = {
  [RESIDENT_IMPORT_STAGE.Queued]: 'Esperando o engine ficar livre',
  [RESIDENT_IMPORT_STAGE.Reading]: '',
  [RESIDENT_IMPORT_STAGE.SheetChoice]: 'Escolha quais abas entram',
  [RESIDENT_IMPORT_STAGE.Review]: 'Confira e aprove',
  [RESIDENT_IMPORT_STAGE.Importing]: '',
  [RESIDENT_IMPORT_STAGE.Done]: '',
  [RESIDENT_IMPORT_STAGE.Failed]: 'Veja o motivo',
  [RESIDENT_IMPORT_STAGE.Discarded]: '',
  [RESIDENT_IMPORT_STAGE.Canceled]: ''
}

export const STAGE_OPTIONS: FilterOption[] = Object.entries(STAGE_LABEL).map(
  ([value, label]) => ({ value, label })
)

export const toneColor = (tone: StageTone, theme: Theme) =>
  ({
    success: theme.text.success,
    running: theme.decoration.main,
    attention: theme.text.warning,
    neutral: theme.text.opacity
  })[tone]
