import {
  IconBolt,
  IconCloudUpload,
  IconCpu,
  IconDoor,
  IconDownload,
  IconLock,
  IconPower,
  IconQrcode,
  IconSettings,
  IconShield,
  IconVideo,
  IconWifi,
  type TablerIcon
} from '@tabler/icons-react'

/** Severidade visual do evento. */
export type EventSeverity = 'ok' | 'warn' | 'err' | 'info'

/** Categorias usadas para agrupar/ilustrar os eventos. */
export type EventCategory =
  | 'energia'
  | 'conexao'
  | 'infra'
  | 'camera'
  | 'sentinela'
  | 'porta'
  | 'config'
  | 'qrcode'
  | 'update'
  | 'backup'
  | 'sistema'
  | 'bloqueio'
  | 'etiqueta'

export interface EventMeta {
  category: EventCategory
  severity: EventSeverity
}

export interface SeverityStyle {
  /** Cor de destaque (accent bar, ícone). */
  accent: string
  /** Fundo suave do badge/ícone. */
  bg: string
  /** Borda do badge. */
  border: string
  /** Cor do texto do badge. */
  fg: string
  /** Rótulo legível. */
  label: string
}

/** Paleta semântica por severidade (hexes idênticos à referência de design). */
export const SEVERITY: Record<EventSeverity, SeverityStyle> = {
  ok: { accent: '#1F9D57', bg: '#E5F5EC', border: '#B6E0C6', fg: '#177A43', label: 'Normal' },
  warn: { accent: '#E8930C', bg: '#FCF1DC', border: '#F0DCA8', fg: '#A9640A', label: 'Atenção' },
  err: { accent: '#E5484D', bg: '#FDECEC', border: '#F5C6C8', fg: '#C0272D', label: 'Falha' },
  info: { accent: '#3B7DD8', bg: '#EAF1FB', border: '#C3D8F2', fg: '#2A63B0', label: 'Informativo' }
}

/** Filtro de severidade da UI: 'all' + as 4 severidades. */
export type SeverityFilter = 'all' | EventSeverity

/** Chips de severidade, na ordem/rótulos da referência (Falha→Atenção→Info→Normal). */
export const SEVERITY_CHIPS: { key: EventSeverity; label: string }[] = [
  { key: 'err', label: 'Falha' },
  { key: 'warn', label: 'Atenção' },
  { key: 'info', label: 'Informativo' },
  { key: 'ok', label: 'Normal' }
]

/** Índice reverso severidade→tipos, computado uma vez sob demanda. */
let _typesBySeverity: Record<EventSeverity, string[]> | null = null

/** Todos os tipos de evento que mapeiam para a severidade dada. */
export const getEventTypesBySeverity = (severity: EventSeverity): string[] => {
  if (!_typesBySeverity) {
    _typesBySeverity = { ok: [], warn: [], err: [], info: [] }
    Object.entries(EVENTS_META).forEach(([type, meta]) =>
      _typesBySeverity![meta.severity].push(type)
    )
  }
  return _typesBySeverity[severity]
}

export interface CategoryStyle {
  label: string
  Icon: TablerIcon
}

/** Rótulo + ícone por categoria. */
export const CATEGORY: Record<EventCategory, CategoryStyle> = {
  energia: { label: 'Energia', Icon: IconBolt },
  conexao: { label: 'Conectividade', Icon: IconWifi },
  infra: { label: 'Infraestrutura', Icon: IconCpu },
  camera: { label: 'Câmera', Icon: IconVideo },
  sentinela: { label: 'Sentinela', Icon: IconShield },
  porta: { label: 'Porta & Driver', Icon: IconDoor },
  config: { label: 'Configurações', Icon: IconSettings },
  qrcode: { label: 'QR Code', Icon: IconQrcode },
  update: { label: 'Atualização', Icon: IconDownload },
  backup: { label: 'Backup & Assets', Icon: IconCloudUpload },
  sistema: { label: 'Sistema', Icon: IconPower },
  bloqueio: { label: 'Bloqueio', Icon: IconLock },
  etiqueta: { label: 'Etiqueta', Icon: IconQrcode }
}

/** Ordem de exibição das categorias no filtro de tipos. */
export const CATEGORY_ORDER: EventCategory[] = [
  'energia',
  'conexao',
  'infra',
  'camera',
  'sentinela',
  'porta',
  'config',
  'qrcode',
  'update',
  'backup',
  'sistema',
  'bloqueio'
]

/**
 * Mapa tipo→{categoria, severidade}. O rótulo legível (PT) vem do backend em
 * `eventLabel`; aqui só guardamos o que a UI precisa para colorir e ilustrar.
 */
export const EVENTS_META: Record<string, EventMeta> = {
  POWER_UP: { category: 'sistema', severity: 'info' },
  POWER_SUPPLY_ALIVE: { category: 'energia', severity: 'ok' },
  POWER_SUPPLY_DEAD: { category: 'energia', severity: 'err' },
  SENTINEL_ALIVE: { category: 'infra', severity: 'ok' },
  SENTINEL_DEAD: { category: 'infra', severity: 'err' },
  CONNECTED_TO_BROKER: { category: 'conexao', severity: 'ok' },
  DISCONNECTED_FROM_BROKER: { category: 'conexao', severity: 'err' },
  BRIDGE_ALIVE: { category: 'infra', severity: 'ok' },
  BRIDGE_DEAD: { category: 'infra', severity: 'err' },
  DRIVER_ALIVE: { category: 'infra', severity: 'ok' },
  DRIVER_DEAD: { category: 'infra', severity: 'err' },
  CAMERA_DETECTED: { category: 'camera', severity: 'ok' },
  CAMERA_DISCONNECTED: { category: 'camera', severity: 'err' },
  FAULT_ON_OUTPUT_TABLET: { category: 'infra', severity: 'err' },
  FAULT_ON_OUTPUT_RASPBERRY: { category: 'infra', severity: 'err' },
  FAULT_ON_OUTPUT_BRIDGES: { category: 'infra', severity: 'err' },
  FAULT_ON_OUTPUT_DRIVERS: { category: 'infra', severity: 'err' },
  RESTORED_ON_OUTPUT_TABLET: { category: 'infra', severity: 'ok' },
  RESTORED_ON_OUTPUT_RASPBERRY: { category: 'infra', severity: 'ok' },
  RESTORED_ON_OUTPUT_BRIDGES: { category: 'infra', severity: 'ok' },
  RESTORED_ON_OUTPUT_DRIVERS: { category: 'infra', severity: 'ok' },
  SENTINEL_INPUT_1_TAMPERED: { category: 'sentinela', severity: 'err' },
  SENTINEL_INPUT_2_TAMPERED: { category: 'sentinela', severity: 'err' },
  SENTINEL_INPUT_1_RESTORED: { category: 'sentinela', severity: 'ok' },
  SENTINEL_INPUT_2_RESTORED: { category: 'sentinela', severity: 'ok' },
  DEVICE_PROCEDURE_EXECUTED: { category: 'sistema', severity: 'info' },
  DEVICE_SHADOW_READED: { category: 'sistema', severity: 'info' },
  DOOR_OPEN_REQUESTED: { category: 'porta', severity: 'info' },
  DOOR_OPEN_FAULT: { category: 'porta', severity: 'err' },
  DOOR_OPEN_SUCCESS: { category: 'porta', severity: 'ok' },
  DOOR_CLOSED: { category: 'porta', severity: 'ok' },
  DOOR_LEFT_OPEN: { category: 'porta', severity: 'warn' },
  DRIVER_AUXILIAR_TAMPERED: { category: 'porta', severity: 'err' },
  DRIVER_AUXILIAR_RESTORED: { category: 'porta', severity: 'ok' },
  SMPS_AC_OUT: { category: 'energia', severity: 'err' },
  SMPS_AC_RESTORED: { category: 'energia', severity: 'ok' },
  SMPS_BATTERY_DISCONNECTED: { category: 'energia', severity: 'err' },
  SMPS_BATTERY_CONNECTED: { category: 'energia', severity: 'ok' },
  SETTINGS_DRIVER_ENROLLED: { category: 'config', severity: 'ok' },
  SETTINGS_DRIVER_UNENROLLED: { category: 'config', severity: 'warn' },
  SETTINGS_DRIVER_LOCKED: { category: 'config', severity: 'warn' },
  SETTINGS_DRIVER_UNLOCKED: { category: 'config', severity: 'ok' },
  SETTINGS_BRIDGE_ENROLLED: { category: 'config', severity: 'ok' },
  SETTINGS_BRIDGE_UNENROLLED: { category: 'config', severity: 'warn' },
  SETTINGS_BRIDGE_LOCKED: { category: 'config', severity: 'warn' },
  SETTINGS_BRIDGE_UNLOCKED: { category: 'config', severity: 'ok' },
  DRIVER_DOOR_TAMPERED: { category: 'porta', severity: 'err' },
  DRIVER_DOOR_RESTORED: { category: 'porta', severity: 'ok' },
  DOOR_OPENED_AFTER_OPEN_FAULT: { category: 'porta', severity: 'warn' },
  QRCODE_RECIVED_INVALID: { category: 'qrcode', severity: 'warn' },
  QRCODE_EZVAULT_RECEIVED: { category: 'qrcode', severity: 'info' },
  MENU_SETTINGS_ACCESS: { category: 'config', severity: 'info' },
  MENU_SETTINGS_CLOSED: { category: 'config', severity: 'info' },
  ADMIN_OPEN_BULK_BOX: { category: 'porta', severity: 'info' },
  ADMIN_OPEN_BULK_BOX_ERROR: { category: 'porta', severity: 'err' },
  ADMIN_OPEN_BULK_DOOR_CLOSED: { category: 'porta', severity: 'ok' },
  ADMIN_OPEN_BULK_DOOR_LEFT_OPEN: { category: 'porta', severity: 'warn' },
  ADMIN_OPEN_SINGLE_BOX: { category: 'porta', severity: 'info' },
  ADMIN_OPEN_SINGLE_BOX_ERROR: { category: 'porta', severity: 'err' },
  ADMIN_OPEN_SINGLE_DOOR_CLOSED: { category: 'porta', severity: 'ok' },
  ADMIN_OPEN_SINGLE_DOOR_LEFT_OPEN: { category: 'porta', severity: 'warn' },
  UPDATE_APK_SCHEDULED: { category: 'update', severity: 'info' },
  UPDATE_APK_DOWNLOAD_STARTED: { category: 'update', severity: 'info' },
  UPDATE_APK_DOWNLOAD_PROGRESS: { category: 'update', severity: 'info' },
  UPDATE_APK_DOWNLOAD_FAILED: { category: 'update', severity: 'err' },
  UPDATE_APK_DOWNLOAD_COMPLETED: { category: 'update', severity: 'ok' },
  UPDATE_APK_SIGNATURE_FAILED: { category: 'update', severity: 'err' },
  UPDATE_APK_VERSION_REJECTED: { category: 'update', severity: 'warn' },
  UPDATE_APK_INSTALL_STARTED: { category: 'update', severity: 'info' },
  UPDATE_APK_INSTALL_FAILED: { category: 'update', severity: 'err' },
  UPDATE_APK_COMPLETED: { category: 'update', severity: 'ok' },
  UPDATE_APK_CANCELED: { category: 'update', severity: 'warn' },
  UPDATE_APK_REQUEST_PERSISTED: { category: 'update', severity: 'info' },
  UPDATE_APK_RECOVERED_FROM_LOCK: { category: 'update', severity: 'warn' },
  UPDATE_APK_SUPERSEDED: { category: 'update', severity: 'warn' },
  SYSTEM_RESET_REQUESTED: { category: 'sistema', severity: 'warn' },
  MAINTENANCE_ACCESSED_BY_CODE: { category: 'sistema', severity: 'warn' },
  UPDATE_FIRMWARE_APPLY_STARTED: { category: 'update', severity: 'info' },
  UPDATE_FIRMWARE_RESET_TRIGGERED: { category: 'update', severity: 'info' },
  UPDATE_FIRMWARE_PENDING_FOUND: { category: 'update', severity: 'warn' },
  UPDATE_FIRMWARE_COMPLETED: { category: 'update', severity: 'ok' },
  UPDATE_FIRMWARE_FAILED: { category: 'update', severity: 'err' },
  UPDATE_FIRMWARE_CONFIRM_FAILED: { category: 'update', severity: 'err' },
  DEVICE_ASSET_UPLOAD_STARTED: { category: 'backup', severity: 'info' },
  DEVICE_ASSET_UPLOAD_COMPLETED: { category: 'backup', severity: 'ok' },
  DEVICE_ASSET_UPLOAD_FAILED: { category: 'backup', severity: 'err' },
  DEVICE_ASSET_DOWNLOAD_STARTED: { category: 'backup', severity: 'info' },
  DEVICE_ASSET_DOWNLOAD_COMPLETED: { category: 'backup', severity: 'ok' },
  DEVICE_ASSET_DOWNLOAD_FAILED: { category: 'backup', severity: 'err' },
  DEVICE_ASSET_RESTORE_SCHEDULED: { category: 'backup', severity: 'info' },
  DEVICE_ASSET_RESTORE_APPLIED: { category: 'backup', severity: 'ok' },
  DEVICE_ASSET_RESTORE_FAILED: { category: 'backup', severity: 'err' },
  DRIVER_DOOR_NORMALIZED: { category: 'porta', severity: 'ok' },
  NORMALIZED_BY_TERMINAL: { category: 'porta', severity: 'ok' },
  DRIVER_BLOCKED_BY_PROCEDURE: { category: 'bloqueio', severity: 'warn' },
  DRIVER_UNBLOCKED_BY_PROCEDURE: { category: 'bloqueio', severity: 'ok' },
  DRIVER_BLOCKED_BY_CONSECTIVE_FAIL_ON_DELIVERY: { category: 'bloqueio', severity: 'err' },
  DRIVER_BLOCKED_BY_TERMINAL: { category: 'bloqueio', severity: 'warn' },
  DRIVER_UNBLOCKED_BY_TERMINAL: { category: 'bloqueio', severity: 'ok' },
  OCR_DECODED_LABEL: { category: 'etiqueta', severity: 'ok' },
  OCR_NOTFOUND_USER: { category: 'etiqueta', severity: 'warn' }
}

const FALLBACK_META: EventMeta = { category: 'sistema', severity: 'info' }

/** Retorna a meta do tipo, com fallback seguro para tipos desconhecidos. */
export const getEventMeta = (type: string): EventMeta =>
  EVENTS_META[type] ?? FALLBACK_META

export const getSeverityStyle = (type: string): SeverityStyle =>
  SEVERITY[getEventMeta(type).severity]

export const getCategoryStyle = (type: string): CategoryStyle =>
  CATEGORY[getEventMeta(type).category]
