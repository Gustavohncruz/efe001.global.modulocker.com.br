import type { NetworkNodeKind } from '../../types'

/**
 * As cores do diagrama, fora do tema de propósito.
 *
 * O laranja de marca já marca o modem; usá-lo também no cabo tiraria do traço a
 * função de dizer *por onde* o equipamento chega. Cinza-azulado para o cabo e
 * azul para o ar são as cores do desenho aprovado, e o verde e o vermelho da
 * presença são os mesmos da legenda.
 */
const DIAGRAM = {
  ethernet: '#52607a',
  wifi: '#3b7fc4',
  online: '#22a559',
  offline: '#c2492f',
  /** Fundo do palco, com a grade pontilhada do desenho. */
  stage: '#f8fafc',
  stageDot: '#dde3ec',
  /** O card do modem é escuro, e não claro como os dos equipamentos. */
  modemSurface: '#374255'
}

/** Medidas do palco, em pixels. Saem das do mockup. */
const METRICS = {
  chipWidth: 150,
  cardWidth: 190,
  /** Altura do conjunto: a ficha do equipamento mais o painel de dados. */
  nodeHeight: 132,
  modemWidth: 220,
  modemHeight: 154,
  modemGap: 88,
  siblingGap: 40,
  levelHeight: 264,
  marginX: 48,
  marginTop: 28,
  marginBottom: 48,
  /** Quanto a curva "sai" na vertical antes de virar para o destino. */
  curveReach: 58
}

/** Como cada tipo se chama na tela. */
const KIND_LABELS: Record<NetworkNodeKind, string> = {
  modulocker: 'Modulocker',
  card_machine: 'Máquina de cartão',
  ip_camera: 'Câmera IP',
  router: 'Roteador',
  switch: 'Switch',
  wan_link: 'Link WAN'
}

/**
 * O traçado de cada tipo, no viewBox 24×24 dos ícones do mockup.
 *
 * SVG inline, e não componente de biblioteca de ícone: o desenho de cada tipo
 * vem do mockup, e nem todos têm equivalente no Tabler — o do link WAN e o do
 * Modulocker em particular.
 */
const KIND_PATHS: Record<NetworkNodeKind, string> = {
  modulocker:
    'M5 3h14v18H5z M12 3v18 M8 7h1 M15 7h1',
  card_machine:
    'M6 2h12v20H6z M9 6h6 M9 17h6',
  ip_camera:
    'M3 8h11v8H3z M14 10l6-3v10l-6-3 M6 19h5',
  router:
    'M3 13h18v7H3z M7 16.5h.01 M11 16.5h.01 M9 13l3-7 M15 13l-3-7 M12 6V4',
  switch: 'M3 9h18v6H3z M7 12h.01 M11 12h.01 M15 12h.01 M18 12h.01',
  wan_link:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M3 12h18 M12 3c2.5 2.4 2.5 15.6 0 18 M12 3c-2.5 2.4-2.5 15.6 0 18'
}

const ANNOTATION_COLORS = [
  '#011E3D',
  '#52607a',
  '#3b7fc4',
  '#22a559',
  '#FF6500',
  '#c2492f'
]

export { ANNOTATION_COLORS, DIAGRAM, KIND_LABELS, KIND_PATHS, METRICS }
