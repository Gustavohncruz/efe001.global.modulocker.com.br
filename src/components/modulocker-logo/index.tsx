import type { FC, ImgHTMLAttributes } from 'react'
import { useThemeMode } from '@/theme'

const ModulockerLogo: FC<ImgHTMLAttributes<HTMLImageElement>> = (props) => {
  const active = useThemeMode()

  return <img src={`/logo-${active}-mode.svg`} alt="Modulocker" {...props} />
}

export { ModulockerLogo }
