import type { FC, MouseEvent } from 'react'
import { IconDeviceDesktopOff } from '@tabler/icons-react'
import { useTheme, withAlpha } from '@/theme'
import type { ArgusPoint } from './helpers'
import { containedRect, normalizeTapPoint } from './helpers'

interface ArgusScreenProps {
  frameDataUrl: string | null
  active: boolean
  onTap: (point: ArgusPoint) => void
}

const ArgusScreen: FC<ArgusScreenProps> = ({ frameDataUrl, active, onTap }) => {
  const { theme } = useTheme()

  const handleClick = (event: MouseEvent<HTMLImageElement>) => {
    const image = event.currentTarget
    const rect = containedRect(
      image.getBoundingClientRect(),
      image.naturalWidth,
      image.naturalHeight
    )
    const point = normalizeTapPoint(rect, event.clientX, event.clientY)
    if (point) onTap(point)
  }

  if (!frameDataUrl) {
    return (
      <div
        className="flex h-full w-full items-center justify-center rounded-lg border border-dashed"
        style={{
          borderColor: theme.border.secondary,
          backgroundColor: withAlpha(theme.background.primary, 0.6)
        }}
      >
        {active ? (
          <span
            className="text-[15px] font-semibold"
            style={{ color: theme.text.secondary }}
          >
            Aguardando a tela do dispositivo...
          </span>
        ) : (
          <IconDeviceDesktopOff size={48} color={theme.text.secondary} />
        )}
      </div>
    )
  }

  return (
    <img
      src={frameDataUrl}
      alt="Tela do dispositivo"
      draggable={false}
      onClick={handleClick}
      className="block h-full w-full cursor-pointer rounded-lg object-contain select-none"
    />
  )
}

export { ArgusScreen }
