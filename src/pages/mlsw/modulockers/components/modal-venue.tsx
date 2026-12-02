import { useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { Button, Input } from '@/components/form'
import { useGetVenueOptionsService } from '@/services/mlsw'
import { useTheme } from '@/theme'
import type { IMlsw } from '../../types'
import { useServicesVenueLink } from '../services'
import { formatDate } from './status'

interface ModalVenueProps {
  open: boolean
  mlsw: IMlsw | null
  onClose: () => void
  onConfirm?: () => void
}

/**
 * Vínculo do equipamento com um local de instalação, e o histórico de onde ele
 * já esteve.
 *
 * A tela pede as duas coisas juntas porque a decisão é uma só: quem vai
 * vincular precisa ver por onde o equipamento passou — é o que evita cadastrar
 * "Feira do Livro" de novo quando já existe "Feira do Livro 2026".
 *
 * O campo aceita texto livre: local que não existe é criado no ato pelo
 * backend. Obrigar cadastro prévio criaria dois passos para a mesma decisão.
 */
const ModalVenue: FC<ModalVenueProps> = ({
  open,
  mlsw,
  onClose,
  onConfirm
}) => {
  const { theme } = useTheme()

  const [venue, setVenue] = useState('')

  const [wasOpen, setWasOpen] = useState(open)

  if (wasOpen !== open) {
    setWasOpen(open)
    if (!open) setVenue('')
  }

  const { data: { data: venues } = {} } = useGetVenueOptionsService(50, {
    enabled: open
  })

  const {
    venueHistory,
    loadingHistory,
    linkVenue,
    unlinkVenue,
    linking,
    unlinking
  } = useServicesVenueLink(mlsw?.serialNumber, {
    enabled: open && !!mlsw?.serialNumber
  })

  const suggestions = useMemo(
    () => (venues ?? []).map((item) => item.name),
    [venues]
  )

  const handleLink = () => {
    if (!venue.trim()) {
      toast.error('Informe o local de instalação')
      return
    }

    toast
      .promise(linkVenue(venue.trim()), {
        loading: 'Vinculando...',
        success: 'Equipamento vinculado ao local!',
        error: 'Não foi possível vincular o local.'
      })
      .then(() => onConfirm?.())
  }

  const handleUnlink = () => {
    toast
      .promise(unlinkVenue(), {
        loading: 'Encerrando...',
        success: 'Participação encerrada!',
        error: 'Não foi possível encerrar a participação.'
      })
      .then(() => onConfirm?.())
  }

  return (
    <ModalContainer
      open={open}
      title={`Local de instalação do ${mlsw?.description ?? ''}`}
      size="lg"
      onClose={onClose}
      onConfirm={handleLink}
      confirmText="Vincular"
      confirmDisabled={linking}
      loading={loadingHistory || linking || unlinking}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col">
          <Input
            name="venue"
            label="Local de instalação"
            list="mlsw-venue-suggestions"
            value={venue}
            onChange={(event) => setVenue(event.target.value)}
          />
          <datalist id="mlsw-venue-suggestions">
            {suggestions.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Local novo é criado ao vincular.
          </span>
        </div>

        <hr style={{ borderColor: theme.border.secondary }} />

        <span className="text-sm font-semibold">Locais por onde já passou</span>

        {!loadingHistory && !venueHistory?.length && (
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Este equipamento ainda não passou por nenhum local.
          </span>
        )}

        <div className="flex flex-col gap-2">
          {(venueHistory ?? []).map((stay) => (
            <div key={stay.id} className="flex flex-col">
              <span className="text-sm font-medium">{stay.venue}</span>
              <span className="text-xs" style={{ color: theme.text.opacity }}>
                {stay.leftAt
                  ? `${formatDate(stay.arrivedAt)} a ${formatDate(stay.leftAt)}`
                  : `desde ${formatDate(stay.arrivedAt)} — está aqui agora`}
              </span>
            </div>
          ))}
        </div>

        {/* Encerrar a participação não é o caminho principal do modal: fica no
            conteúdo, e não junto do botão de vincular. */}
        {!!mlsw?.venue && (
          <div className="flex">
            <Button
              label="Encerrar participação"
              variant="outline"
              disabled={unlinking}
              onClick={handleUnlink}
            />
          </div>
        )}
      </div>
    </ModalContainer>
  )
}

export { ModalVenue }
