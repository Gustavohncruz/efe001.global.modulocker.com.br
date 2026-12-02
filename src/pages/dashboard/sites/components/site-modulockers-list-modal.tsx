import { type FC, useState } from 'react'
import dayjs from 'dayjs'
import { IconList } from '@tabler/icons-react'
import {
  EmptyState,
  IconButton,
  ModalContainer,
  Spinner
} from '@/components/common'
import { useTheme } from '@/theme'
import { useServicesGetSiteCondosModulockers } from '../services'
import type { ISiteCondoInfo, SiteModulockersOption } from '../../types'
import { CondoModulockersModal } from './condo-modulockers-modal'

const TITLES: Record<SiteModulockersOption, string> = {
  offline: 'Condomínios Offline',
  tampered: 'Condomínios Violados'
}

interface SiteModulockersListModalProps {
  option: SiteModulockersOption
  open: boolean
  onClose: () => void
}

/**
 * Condomínios com modulockers offline ou violados. Cada linha resume o
 * condomínio; com mais de um modulocker, abre o detalhamento em outro modal.
 */
const SiteModulockersListModal: FC<SiteModulockersListModalProps> = ({
  option,
  open,
  onClose
}) => {
  const { theme } = useTheme()
  const [detail, setDetail] = useState<ISiteCondoInfo>()

  const { condosInfo, loadingCondosInfo } = useServicesGetSiteCondosModulockers(
    option,
    open
  )

  return (
    <>
      <ModalContainer
        open={open}
        title={TITLES[option]}
        size="2xl"
        onClose={onClose}
      >
        <Spinner active={loadingCondosInfo} />

        <div className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto">
          {!loadingCondosInfo && condosInfo.length === 0 ? (
            <EmptyState message="Nenhum condomínio encontrado." />
          ) : (
            condosInfo.map((condoInfo) => {
              const [first] = condoInfo.modulockers
              const hasMany = condoInfo.modulockers.length > 1

              return (
                <div
                  key={condoInfo.condo}
                  className="flex items-center justify-between gap-4 rounded-lg border p-3"
                  style={{
                    backgroundColor: theme.background.primary,
                    borderColor: theme.border.secondary
                  }}
                >
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span
                      className="truncate text-sm font-semibold"
                      style={{ color: theme.text.primary }}
                    >
                      {condoInfo.condo}
                    </span>
                    <span
                      className="truncate text-xs"
                      style={{ color: theme.text.opacity }}
                    >
                      {hasMany
                        ? `${condoInfo.modulockers.length} modulockers`
                        : `${first?.modulocker} (${first?.serialNumber})${
                            first?.ocurredAt
                              ? ` - ${dayjs(first.ocurredAt).format('DD/MM/YY HH:mm')}`
                              : ''
                          }`}
                    </span>
                  </div>

                  {hasMany && (
                    <IconButton onClick={() => setDetail(condoInfo)}>
                      <IconList size={18} color={theme.text.primary} />
                    </IconButton>
                  )}
                </div>
              )
            })
          )}
        </div>
      </ModalContainer>

      {detail && (
        <CondoModulockersModal
          condo={detail.condo}
          modulockers={detail.modulockers}
          onClose={() => setDetail(undefined)}
        />
      )}
    </>
  )
}

export { SiteModulockersListModal }
