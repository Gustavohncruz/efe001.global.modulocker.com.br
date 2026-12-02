export type TOcrConfidence = 'Confident' | 'Ambiguous' | 'NotFound'

export type TOcrReadingMode = 'dirigida' | 'sem-layout'

export interface IOcrBox {
  x: number
  y: number
  w: number
  h: number
}

export interface IOcrLine {
  text: string
  confidence: number
  box: IOcrBox
}

export interface IOcrTimings {
  photo: number
  orient: number
  detect: number
  recognize: number
  ocr: number
  wait: number
  registry: number
  match: number
  total: number
}

export interface IOcrCandidate {
  residentId: string
  residentName: string
  unitId: string
  unitDisplay: string
  score: number
}

export interface IOcrDiagnostics {
  best: number
  second: number
  topCoverage: number
  topPrecision: number
  unitMatched: boolean
  unitContradicted: boolean
  unitConflict: boolean
  poolSize: number
  consideredSize: number
  registrySize: number
}

export interface IOcrDecision {
  confidence: TOcrConfidence
  matched: boolean
  unitResolved: boolean
  unit: {
    kinds: string[]
    values: string[]
  }
  margin: number | null
  candidates: IOcrCandidate[]
  diagnostics?: IOcrDiagnostics
}

export type TOcrOutcomeAction =
  | 'confirmed'
  | 'readAgain'
  | 'keyboard'
  | 'closed'
  | 'abandoned'

export interface IOcrOutcome {
  action: TOcrOutcomeAction
  residentId?: string
  unitId?: string
  position: number | null
  decisionMs: number
}

export interface IOcrReadInfo {
  boxesDetected: number
  boxesRead: number
  markerFound: boolean
  rejectedLines: IOcrLine[]
}

export interface IOcrImageQuality {
  sharpness: number
  brightness: number
  contrast: number
}

export interface IOcrParams {
  detectMaxSide: number
  recHeight: number
  recMaxWidth: number
  detectThreshold: number
  minBoxArea: number
  boxPadRatio: number
  boxPadRatioX: number
  lineMergeRatio: number
  minLineConfidence: number
}

export interface IOcrCaptureMetadata {
  schemaVersion: number
  captureId: string
  capturedAt: string
  appVersion: string
  models: {
    detector: string
    recognizer: string
  }
  readingMode: TOcrReadingMode
  image: {
    width: number
    height: number
    rotateCw: number
    mirror: boolean
  }
  params: IOcrParams
  text: string
  lines: IOcrLine[]
  timingsMs: IOcrTimings
  decision: IOcrDecision
  ocr?: IOcrReadInfo
  imageQuality?: IOcrImageQuality
  outcome?: IOcrOutcome
}

export interface IOcrCapture {
  id: string
  serialNumber: string
  modulockerName: string | null
  captureId: string
  fileKey: string
  fileSize: string
  sha256: string
  text: string
  matched: boolean
  confidence: TOcrConfidence
  readingMode: TOcrReadingMode
  capturedAt: string
  createdAt: string
  metadata: IOcrCaptureMetadata
}

export interface IOcrCaptureListResponse {
  info: {
    total: number
    size: number
    offset: number
    limit: number
  }
  data: IOcrCapture[]
}

export interface IOcrCaptureStats {
  total: number
  confident: number
  ambiguous: number
  notFound: number
  avgTotalMs: number | null
}

export interface IOcrDeleteOldestPayload {
  serialNumber: string
  count: number
}

export interface IOcrDeleteOldestResponse {
  deleted: number
  failed: number
}

export interface IOcrReportPayload {
  serialNumber: string
  from: string
  to: string
}
