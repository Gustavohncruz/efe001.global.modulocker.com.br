import type { IMlswPresence } from './modulockers'

/** Um box como o servidor o conhece pelo último reporte (RP4) */
export interface IMlswKnownBox {
  box: number
  bridge: number | null
  slot: number | null
  enrolled: boolean
  size: number | null
  doorClosed: boolean | null
  occupied: boolean
  tampered: boolean
  driverOnline: boolean | null
  rentDeviceId: string | null
  userDoc: string | null
}

/**
 * O que o servidor já sabe. `at` nulo significa que nenhum reporte chegou —
 * equipamento novo, ou que nunca subiu.
 */
export interface IMlswKnownStatus {
  at: string | null
  boxes: IMlswKnownBox[]
  presence?: IMlswPresence
}

/** Um box na leitura ao vivo (§4 do contrato) */
export interface IMlswLiveBox {
  tag: number
  bridge: number
  slot: number
  enrolled: boolean
  size: number
  doorClosed: boolean
  occupied: boolean
  rent: { id: string; userDoc: string; startedAt: string } | null
}

export interface IMlswLiveStatus {
  at: string
  boxes?: IMlswLiveBox[]
  bridges?: {
    address: number
    enrolled: boolean
    online: boolean
    isHdmi: boolean
  }[]
  power?: { ac: boolean; battery: boolean }
  build?: { appVersion: string; androidVersion: string; env: string }
  network?: { ip: string; mode: string }
}

/**
 * Resultado do `mlsw-sql-exec`. `rows` vem quando a consulta devolve linhas;
 * todo valor chega como string, porque é o que o device consegue afirmar sobre
 * o tipo de uma coluna de SQLite.
 */
export interface IMlswSqlResult {
  count: number
  rows?: Record<string, string>[]
  raw?: string
}

/** Saída de um comando do shell embarcado */
export interface IMlswShellResult {
  stdout?: string
  stderr?: string
}

/**
 * Um box como o painel o desenha, vindo de qualquer das duas fontes.
 *
 * A leitura ao vivo não traz `tampered` nem `driverOnline` — o equipamento
 * responde o que sabe naquele instante, e essas duas vêm do reporte. Campo
 * ausente é "não sei", e não "está tudo bem".
 */
export interface IBoxCell {
  tag: number
  enrolled: boolean
  occupied: boolean
  doorClosed: boolean | null
  size: number | null
  tampered?: boolean
  driverOnline?: boolean | null
  userDoc?: string | null
  rentDeviceId?: string | null
  startedAt?: string | null
}

/**
 * A linha da reserva como a busca a devolve. Sem senha de propósito: ela só
 * existe no detalhe, para não trafegar a senha de uma página inteira.
 */
export interface IMlswPanelRent {
  id: string
  code: string | null
  userDoc: string
  startedAt: string
}
