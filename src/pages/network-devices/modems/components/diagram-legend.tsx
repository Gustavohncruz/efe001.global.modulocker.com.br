import type { FC } from 'react'
import { useTheme } from '@/theme'
import { DIAGRAM } from './diagram-tokens'

interface DotProps {
  color: string
  label: string
}

const Dot: FC<DotProps> = ({ color, label }) => (
  <span className="flex items-center gap-1.5">
    <span
      className="h-2.5 w-2.5 rounded-full"
      style={{ backgroundColor: color }}
    />
    {label}
  </span>
)

/**
 * As convenções do desenho, na barra acima do palco.
 *
 * As duas linhas dizem por onde o equipamento chega; os dois pontos dizem se ele
 * está de pé. São eixos diferentes, e é por isso que a legenda mostra os quatro.
 */
/**
 * @param editing troca a dica de uso pela do modo editor
 */
const DiagramLegend: FC<{ editing?: boolean }> = ({ editing }) => {
  const { theme } = useTheme()

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5 text-xs"
      style={{ borderColor: theme.border.secondary, color: theme.text.opacity }}
    >
      <div className="flex flex-wrap items-center gap-5">
        <span className="flex items-center gap-2">
          <svg width="30" height="12" viewBox="0 0 30 12">
            <line
              x1="1"
              y1="6"
              x2="29"
              y2="6"
              stroke={DIAGRAM.ethernet}
              strokeWidth="2.4"
            />
          </svg>
          Ethernet
        </span>

        <span className="flex items-center gap-2">
          <svg width="30" height="12" viewBox="0 0 30 12">
            <line
              x1="1"
              y1="6"
              x2="29"
              y2="6"
              stroke={DIAGRAM.wifi}
              strokeWidth="2.4"
              strokeDasharray="4 4"
            />
          </svg>
          Wi-Fi
        </span>

        <Dot color={DIAGRAM.online} label="Online" />
        <Dot color={DIAGRAM.offline} label="Offline" />
      </div>

      <span>
        {editing
          ? 'Modo editor: as mudanças só valem depois de Salvar diagrama'
          : 'Clique em um dispositivo para ver os detalhes'}
      </span>
    </div>
  )
}

export { DiagramLegend }
