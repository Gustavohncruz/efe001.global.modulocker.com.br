/** Item da listagem de encomendas (POST /delivery/search). */
export interface ITransactionsResponse {
  /** resumo do vídeo da operação; ausente quando a encomenda não tem gravação */
  video?: ITransactionVideoSummary

  id: string
  createdAt: string
  code: string
  legacyCode: number
  mlSN: string
  mlDescription: string
  condoId: string
  condoDescription: string
  transactionState: string
  boxState: string
  fsmState: string
  tag: number
  size: string
  isThermal: boolean
  isIfood: boolean
  isHandi: boolean
  handiReceiveOnRegular: boolean
  mode: string
  expiresAt: string
  unitId: string
  description: string | null
  deliveryByUnit: boolean
  pickedBy: string | null
  pickedAt: string | null
  collectedBy: string | null
  collectedAt: string | null
  canceledBy: string | null
  canceledAt: string | null
  finished: boolean
  /** nenhum destinatário confirmou o aviso da encomenda */
  notifyResidentFailed: boolean
  /** a porta já falhou ao abrir na entrega desta encomenda */
  doorErrorOnDelivery: boolean
  /** a porta já falhou ao abrir na retirada desta encomenda */
  doorErrorOnPickup: boolean
  actions: string[]
  expired: boolean
  residents: {
    name: string
    phone: string
  }[]
  unit: string[]
}

export type TransactionExportType = 'pdf' | 'xlsx' | 'csv'

export interface IPickupExtendedForm {
  residentIndex: string
  expiresIntervalHours: number | ''
}

export interface IPickupExtendedPayload {
  id: string
  expiresIntervalHours: number
  phone?: string
}

export interface IPickupExtendedResponse {
  id: string
  ticket: string
  serialNumber: string
  expiresAt: string
}

export interface IPickupExtendedRecipient {
  name: string
  phone: string
}

export interface IPickupExtendedWhatsappPayload
  extends IPickupExtendedPayload,
    IPickupExtendedRecipient {
  phone: string
}

export interface IPickupExtendedWhatsappResponse {
  id: string
  serialNumber: string
  expiresAt: string
}

/** Etapa do histórico da encomenda (POST /delivery/details). */
export interface ITransactionSteps {
  step: string
  order: number
  at: string
  args: object
  title: string
  description: string
}

/** Destinatário da encomenda, com QR Codes e mensagem de WhatsApp associada. */
export interface ITransactionResidents {
  id: string
  name: string
  phone: string
  code: string
  qrCodes: {
    id: string
    qrcode: string
    credits: number
    expiresAt: string
  }[]
  whatsappMessage: {
    id: string
    metaId: string
    formatter: string
    args: {
      box: string
      name: string
      location: string
      password: string
      expiresAt: string
      qrcodeData: string
      complements: string[]
      expiresAtTime: string
    }
    message: string
    status: string
    at: string
    errorCode: string | null
    errorDescription: string | null
    hookSteps: {
      fromStatus: string
      toStatus: string
      applied: boolean
      errorCode: string | null
      errorDescription: string | null
      createdAt: string
    }[]
  }
}

/** Detalhe completo da encomenda (GET /delivery/details/:id). */
/** Estado do vídeo da operação, como a serialização da encomenda o resume. */
export type TDeliveryVideoState =
  | 'NONE'
  | 'PROCESSING'
  | 'AVAILABLE'
  | 'FAILED'

export type TDeliveryVideoKind =
  | 'DELIVERY'
  | 'CORREIOS'
  | 'PICKUP'
  | 'ADMIN_COLLECT'
  | 'ADMIN_APPEND'
  | 'ADMIN_OPEN'

export interface ITransactionVideoSummary {
  state: TDeliveryVideoState
  count: number
}

/** Um vídeo já processado e pronto para assistir. */
export interface IDeliveryVideo {
  id: string
  /** gravação a que pertence: uma encomenda pode ter mais de uma (entrega e retirada) */
  sessionId: string
  kind: TDeliveryVideoKind | null
  position: number
  name: string
  durationMs: number
  width: number
  height: number
  firstSampleWallClockMs: string
  expiresAt: string
  hasThumbnail: boolean
}

/** Foto da etiqueta tirada na leitura por OCR, vinculada à encomenda. */
export interface IDeliveryPicture {
  id: string
  /** id que o aparelho deu à captura */
  captureId: string
  capturedAt: string
  fileSize: string
}

export interface ITransactionDetailsResponse {
  /** resumo do vídeo da operação, como o backend o serializa */
  video?: ITransactionVideoSummary

  id: string
  actions: string[]
  createdAt: string
  code: string
  mlSN: string
  mlDescription: string
  condoId: string
  condoDescription: string
  transactionState: string
  boxState: string
  fsmState: string
  tag: number
  size: string
  isThermal: boolean
  isIfood: boolean
  isHandi: boolean
  handiReceiveOnRegular: boolean
  mode: string
  expiresAt: string
  unitId: string
  description: string | null
  deliveryByUnit: boolean
  pickedBy: string | null
  pickedAt: string | null
  collectedBy: string | null
  collectedAt: string | null
  canceledBy: string | null
  canceledAt: string | null
  finished: boolean
  residents: ITransactionResidents[]
  unitKinds: string[]
  steps: ITransactionSteps[]
}

/** Passo do webhook da Twilio no envio da mensagem. */
export interface IHookSteps {
  id: string
  createdAt: string
  fromStatus: string
  toStatus: string
  applied: boolean
  twilioPayload: {
    To: string
    From: string
    path: string
    SmsSid: string
    ErrorCode: string | undefined
    SmsStatus: string
    AccountSid: string
    ApiVersion: string
    MessageSid: string
    ChannelPrefix: string
    MessageStatus: string
    ChannelToAddress: string
    ChannelInstallSid: string
    StructuredMessage: string | undefined
  }
}

/** Mensagem de WhatsApp enviada ao destinatário (GET /wpp-msg/by-id/:id). */
export interface ITransactionPhoneMessageResponse {
  id: string
  createdAt: string
  to: string
  formatter: string
  args: {
    box: string
    name: string
    phone: string
    location: string
    password: string
    expiresAt: string
    qrcodeData: string
    complements: string[]
    expiresAtTime: string
  }
  status: string
  formated: boolean
  solvedMessage: string
  templateId: string
  contentVariables: {
    date: string
    hour: string
    image: string
    boxTag: string
    userName: string
    modulocker: string
  }
  image: {
    url: string
    bucketName: string
  }
  sent: boolean
  sentStatus: string
  hookSteps: IHookSteps[]
}

/** Corpo das ações em lote de encomendas (renovar/cancelar). */
export interface IDeliveryActions {
  deliveries: string[]
}

/** Motivo da recusa devolvido pelo dispositivo no cancelamento. */
export type TDeliveryCancelReason =
  | 'NOT_FOUND'
  | 'ALREADY_FINISHED'
  | 'INVALID_ID'
  | 'DB_ERROR'
  | 'DEVICE_BUSY'

export interface IDeliveryActionResultItem {
  id: string
  success: boolean
  errorMessage?: string
  reason?: TDeliveryCancelReason
}

export interface IDeliveryActionsResult {
  success?: boolean
  results?: IDeliveryActionResultItem[]
}

/** Corpo das ações que geram QR Code (coletar/adicionar/tratar entrega). */
export interface IDeliveryActionsQrCode {
  id: string
  adminId: string
  phone: string
}

/** Resposta das ações de QR Code — carrega o ticket a ser exibido. */
export interface IDeliveryActionsTicket extends IDeliveryActionsResult {
  ticket?: string
}
