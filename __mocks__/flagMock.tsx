// O `Flag` real resolve os SVGs com `import.meta.glob`, que só existe no Vite —
// o Jest não consegue nem parsear o módulo. Aqui devolvemos um <img> com a
// mesma API pública (code/fallback/props de img), o suficiente para os testes
// que renderizam o seletor de país.
import type { ImgHTMLAttributes, ReactNode } from 'react'

interface FlagProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  code?: string
  fallback?: ReactNode
}

const Flag = ({ code, fallback = null, alt, ...rest }: FlagProps) => {
  if (!code) return fallback

  return (
    <img
      {...rest}
      src="test-file-stub"
      alt={alt ?? `Bandeira ${code.toUpperCase()}`}
    />
  )
}

export default Flag
export { Flag }
