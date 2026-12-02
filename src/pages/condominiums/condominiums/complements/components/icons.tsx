import {
  IconBuilding,
  IconBuildingCommunity,
  IconCategory,
  IconHome,
  IconMapPin,
} from '@tabler/icons-react'

interface ComplementGlyphProps {
  complement: string
  size?: number
  className?: string
  style?: React.CSSProperties
}

/** Ícone associado a cada tipo de complemento conhecido. */
const ComplementGlyph = ({ complement, ...props }: ComplementGlyphProps) => {
  switch (complement) {
    case 'Quadra':
      return <IconMapPin {...props} />
    case 'Bloco':
      return <IconBuildingCommunity {...props} />
    case 'Torre':
    case 'Prédio':
      return <IconBuilding {...props} />
    case 'Apartamento':
    case 'Casa':
    case 'Sala':
    case 'Loja':
      return <IconHome {...props} />
    default:
      return <IconCategory {...props} />
  }
}

export { ComplementGlyph }
