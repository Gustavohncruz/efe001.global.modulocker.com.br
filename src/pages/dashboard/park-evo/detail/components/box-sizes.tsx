import type { FC } from 'react'
import { KpiItem } from '@/pages/dashboard/components'
import type { IBoxSizeCount } from '@/pages/condominiums/dashboard/types'

const TAMANHOS: [keyof IBoxSizeCount, string][] = [
  ['p', 'P'],
  ['m', 'M'],
  ['g', 'G'],
  ['gg', 'GG'],
  ['xg', 'XG']
]

interface BoxSizesProps {
  total?: IBoxSizeCount
  available?: IBoxSizeCount
  loading?: boolean
}

const BoxSizes: FC<BoxSizesProps> = ({ total, available, loading }) => (
  <>
    {TAMANHOS.map(([chave, rotulo]) => {
      const quantos = total?.[chave] ?? 0
      const livres = available?.[chave] ?? 0
      return (
        <KpiItem
          key={chave}
          label={`Tamanho ${rotulo}`}
          value={total ? `${livres} / ${quantos}` : '-'}
          loading={loading}
          note={
            !total
              ? undefined
              : quantos === 0
                ? 'sem box deste tamanho'
                : livres === 0
                  ? 'esgotado'
                  : `${Math.round((livres / quantos) * 100)}% livre`
          }
        />
      )
    })}
  </>
)

export { BoxSizes }
