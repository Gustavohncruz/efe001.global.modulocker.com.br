import type { FC } from 'react'
import toast from 'react-hot-toast'
import { Select } from '@/components/form'
import { ModalContainer } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type { IModem } from '../../types'
import {
  useServicesInstallationSites,
  useServicesUpdateModem
} from '../services'

interface ModalLinkSiteProps {
  modem: IModem
  open: boolean
  onClose: () => void
  onSaved: () => void
}

/**
 * @param modem o modem que vai mudar de local
 * @param open controla a exibição
 * @param onClose fecha o modal
 * @param onSaved recarrega a listagem depois de gravar
 */
const ModalLinkSite: FC<ModalLinkSiteProps> = ({
  modem,
  open,
  onClose,
  onSaved
}) => {
  const { theme } = useTheme()

  const { sites, loadingSites } = useServicesInstallationSites()
  const { updateModem, updatingModem } = useServicesUpdateModem(modem.id)

  const siteOptions = [
    { value: '', label: 'Sem instalação' },
    ...sites.map((site) => ({
      value: site.id,
      label: site.name,
      description: site.address ?? undefined
    }))
  ]

  const formSubmit = (values: { site_id: string }) => {
    const site = sites.find((item) => item.id === values.site_id)

    toast
      .promise(updateModem({ data: { site_id: values.site_id || null } }), {
        loading: 'Salvando...',
        success: site
          ? `Modem vinculado a ${site.name}!`
          : 'Modem desvinculado da instalação.',
        error: 'Não foi possível salvar a instalação.'
      })
      .then(() => {
        onSaved()
        onClose()
      })
      .catch(() => undefined)
  }

  return (
    <ModalContainer open={open} onClose={onClose} title="Vincular à instalação">
      <FormWrapper
        initialValues={{ site_id: modem.siteId ?? '' }}
        onSubmit={formSubmit}
        onCancel={onClose}
        confirmLabel="Salvar"
        loading={updatingModem}
        enableReinitialize
      >
        <span
          className="font-mono text-sm"
          style={{ color: theme.text.opacity }}
        >
          modem {modem.serialNumber ?? '—'}
          {modem.description ? ` · ${modem.description}` : ''}
        </span>

        <Select
          name="site_id"
          label="Local de instalação"
          options={siteOptions}
          loading={loadingSites}
          searchable
        />

        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Local novo se cadastra em Dispositivos de Rede › Locais.
        </span>
      </FormWrapper>
    </ModalContainer>
  )
}

export { ModalLinkSite }
