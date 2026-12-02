import { type FC, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { EmptyState, ModalContainer } from '@/components/common'
import { InputSearch } from '@/components/form'
import { useTheme } from '@/theme'
import type { ISiteModulockerInfo } from '../../types'

interface CondoModulockersModalProps {
  condo?: string
  modulockers: ISiteModulockerInfo[]
  onClose: () => void
}

/**
 * Modulockers de um condomínio da lista. Aberto só quando o condomínio tem mais
 * de um — com um único, a linha da lista já mostra tudo.
 */
const CondoModulockersModal: FC<CondoModulockersModalProps> = ({
  condo,
  modulockers,
  onClose
}) => {
  const { theme } = useTheme()
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return modulockers

    return modulockers.filter(
      (modulocker) =>
        modulocker.modulocker?.toLowerCase().includes(term) ||
        modulocker.serialNumber?.toLowerCase().includes(term)
    )
  }, [modulockers, search])

  return (
    <ModalContainer
      open
      title={condo ? `Modulockers - ${condo}` : 'Modulockers'}
      size="lg"
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        <InputSearch
          value={search}
          placeholder="Pesquisar pelo Modulocker"
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="flex max-h-72 flex-col gap-2 overflow-y-auto">
          {filtered.length === 0 ? (
            <EmptyState message="Nenhum modulocker encontrado." />
          ) : (
            filtered.map((modulocker) => (
              <div
                key={modulocker.serialNumber}
                className="flex flex-col gap-0.5 rounded-lg border p-3"
                style={{
                  backgroundColor: theme.background.primary,
                  borderColor: theme.border.secondary
                }}
              >
                <span
                  className="text-sm font-semibold"
                  style={{ color: theme.text.primary }}
                >
                  {modulocker.modulocker}
                </span>
                <span
                  className="font-mono text-xs"
                  style={{ color: theme.text.opacity }}
                >
                  {modulocker.serialNumber}
                  {modulocker.ocurredAt
                    ? ` - ${dayjs(modulocker.ocurredAt).format('DD/MM/YY HH:mm')}`
                    : ''}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </ModalContainer>
  )
}

export { CondoModulockersModal }
