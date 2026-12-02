import type { FC } from 'react'
import { IconMapPin } from '@tabler/icons-react'
import { FilterButton } from '@/components/common'
import { useTheme } from '@/theme'
import type { IInstallationSite } from '../../types'

interface SiteFilterProps {
  sites: IInstallationSite[]
  value: string
  onChange: (siteId: string) => void
  loading?: boolean
}

/**
 * @param sites os locais, com a contagem de modens
 * @param value local ativo; vazio significa todos
 * @param onChange troca o local ativo
 * @param loading esconde enquanto os locais carregam
 */
const SiteFilter: FC<SiteFilterProps> = ({
  sites,
  value,
  onChange,
  loading
}) => {
  const { theme } = useTheme()

  if (loading || sites.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <IconMapPin size={16} style={{ color: theme.text.opacity }} />

      <FilterButton active={!value} onClick={() => onChange('')}>
        Todos
      </FilterButton>

      {sites.map((site) => (
        <FilterButton
          key={site.id}
          active={value === site.id}
          onClick={() => onChange(value === site.id ? '' : site.id)}
        >
          {`${site.name} (${site.modemCount})`}
        </FilterButton>
      ))}
    </div>
  )
}

export { SiteFilter }
