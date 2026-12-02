import type { PaginationInfo } from '@/types/common'

export type TCrashCollectionState =
  | 'Pending'
  | 'Collecting'
  | 'Collected'
  | 'Analyzing'
  | 'Analyzed'
  | 'Failed'

export type TCrashApp = 'self-storage'

export type TCrashFindingCategory =
  | 'native-crash'
  | 'java-crash'
  | 'anr'
  | 'ui-frozen'
  | 'power-up'

export type TCrashSymbolsStatus =
  | 'resolvido'
  | 'sem-simbolos'
  | 'fora-do-app'
  | 'nao-se-aplica'

export interface ICrashCollection {
  id: string
  serialNumber: string
  modulockerName?: string
  requestedBy?: string
  collectionState: TCrashCollectionState
  errorMessage?: string | null
  deviceAppVersion?: string | null
  collectedAt?: string | null
  analyzedAt?: string | null
  artifactCount: number
  findingCount: number
  createdAt: string
}

export interface ICrashCollectionListResponse {
  info: PaginationInfo
  data: ICrashCollection[]
}

export interface ICrashArtifact {
  id: string
  kind: string
  name: string
  command: string
  ok: boolean
  errorMessage?: string | null
  fileSize: number
  occurredAt?: string | null
}

export interface ICrashFrame {
  index: number
  pc: string
  lib: string
  symbol?: string
  function?: string
  file?: string
  line?: number
  column?: number
}

export interface ICrashSnippetLine {
  number: number
  text: string
}

export interface ICrashSnippet {
  file: string
  line: number
  lines: ICrashSnippetLine[]
}

export interface ICrashFinding {
  id: string
  artifactId?: string | null
  category: TCrashFindingCategory
  title: string
  process?: string | null
  signal?: string | null
  occurredAt?: string | null
  appVersion?: string | null
  versionSource?: string | null
  buildId?: string | null
  frames: ICrashFrame[]
  sourceFile?: string | null
  sourceLine?: number | null
  snippet?: ICrashSnippet | null
  symbolsStatus: TCrashSymbolsStatus
  details: Record<string, unknown>
}

export interface ICrashCollectionDetail {
  collection: ICrashCollection
  artifacts: ICrashArtifact[]
  findings: ICrashFinding[]
}
