import type { IBoxCell } from '../../types'

export const BOX_STATE = {
  unknown: { label: 'Sem informação', color: '#94a3b8' },
  free: { label: 'Livre', color: '#4ade80' },
  busy: { label: 'Em uso', color: '#60a5fa' },
  open: { label: 'Porta aberta', color: '#38bdf8' },
  tampered: { label: 'Arrombada', color: '#f87171' }
} as const

export type BoxStateKey = keyof typeof BOX_STATE

export const boxStateOf = (box?: IBoxCell): BoxStateKey => {
  if (!box || !box.enrolled) return 'unknown'
  if (box.tampered) return 'tampered'
  if (box.doorClosed === false) return 'open'
  if (box.occupied) return 'busy'
  return 'free'
}
