import type { ImgHTMLAttributes, ReactNode } from 'react'

/**
 * `Flag` com a mesma API do `react-world-flags`, mas sem o custo dele.
 *
 * O entrypoint publicado (`dist/react-world-flags.js`) é um bundle webpack de
 * 3,6 MB com as 256 bandeiras embutidas como data URI num único objeto,
 * indexado dinamicamente — ou seja, impossível de tree-shakear: quem importa
 * uma bandeira leva todas, em JavaScript.
 *
 * Aqui as bandeiras continuam vindo do mesmo pacote (`svg-country-flags`,
 * já otimizadas com svgo), só que como *assets*: o `?url&no-inline` faz o Vite
 * emitir cada SVG como arquivo e deixar no bundle apenas a URL. O JS cai de
 * 3,6 MB para ~12 KB de strings, e o browser baixa só as bandeiras que
 * realmente aparecem na tela.
 *
 * Também evitamos o `world-countries` (mais de 1 MB de JSON) que o pacote usa
 * só para converter alpha-3/numérico em alpha-2 — nossa lista em `countries.ts`
 * já é toda alpha-2.
 */
const flagUrls = import.meta.glob<string>(
  '/node_modules/react-world-flags/src/svgs/*.svg',
  { query: '?url&no-inline', import: 'default', eager: true },
)

/**
 * Normaliza um código para a chave do mapa. O hífen vira `_` porque existem
 * subdivisões (`gb-eng`, `gb-sct`, …) e queremos que `GB-ENG` e `GB_ENG`
 * resolvam para a mesma bandeira — mesmo comportamento do `react-world-flags`.
 */
const toKey = (value: string) => value.toUpperCase().replace(/-/g, '_')

/** `{ '/node_modules/.../gb-eng.svg': url }` → `{ GB_ENG: url }` */
const flags: Record<string, string> = Object.fromEntries(
  Object.entries(flagUrls).map(([path, url]) => [
    toKey(path.slice(path.lastIndexOf('/') + 1, -4)),
    url,
  ]),
)

interface FlagProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  /** Código ISO 3166-1 alpha-2 (ex.: `BR`). */
  code?: string
  /** Renderizado quando não há bandeira para o código. */
  fallback?: ReactNode
}

const Flag = ({ code, fallback = null, alt, ...rest }: FlagProps) => {
  if (!code) return fallback

  const src = flags[toKey(code)]
  if (!src) return fallback

  return (
    <img
      {...rest}
      src={src}
      alt={alt ?? `Bandeira ${code.toUpperCase()}`}
      // A lista de países renderiza ~194 bandeiras de uma vez; sem isso o
      // browser dispararia todas as requisições ao abrir o dropdown.
      loading="lazy"
      decoding="async"
    />
  )
}

export default Flag
export { Flag }
