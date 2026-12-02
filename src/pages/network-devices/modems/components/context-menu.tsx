import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconBolt,
  IconBulb,
  IconChartLine,
  IconDeviceLaptop,
  IconKey,
  IconMapPin,
  IconPencil,
  IconSettings
} from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { IModem, IModemResetPulse } from '../../types'
import { ModalSettingsCode } from './modal-settings-code'
import { ModalResetPulse } from './modal-reset-pulse'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import {
  useServicesIdentifyModem,
  useServicesModemResetPulse
} from '../services'

const MODEMS_PATH = '/network-devices/modems'

const RESET_PULSE_GRACE_SECONDS = 30

/**
 * @param pulse último pulso, já concluído
 * @returns a duração medida pelo modem, ou a pedida quando faltam os instantes
 */
const resetPulseSeconds = (pulse: IModemResetPulse) =>
  pulse.startedAt && pulse.endedAt
    ? Math.round(
        (new Date(pulse.endedAt).getTime() -
          new Date(pulse.startedAt).getTime()) /
          1000
      )
    : pulse.durationSeconds

interface ModemContextMenuProps {
  data: IModem
  onLinkSite: () => void
}

/**
 * @param data o modem da linha
 * @param onLinkSite abre a escolha da instalação
 */
const ModemContextMenu = ({ data, onLinkSite }: ModemContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const [modalCode, setModalCode] = useState(false)

  const [modalResetPulse, setModalResetPulse] = useState(false)

  const [resetPulseSentSeconds, setResetPulseSentSeconds] = useState<
    number | null
  >(null)

  const watchingResetPulse = resetPulseSentSeconds !== null

  const { identify } = useServicesIdentifyModem(data.id)

  const onResetPulseUpdate = useCallback((pulse: IModemResetPulse) => {
    if (pulse.status === 'done') {
      const seconds = resetPulseSeconds(pulse)
      toast.success(
        seconds === null
          ? 'Pulso concluído.'
          : `Pulso concluído (${seconds} s).`
      )
      setResetPulseSentSeconds(null)
    } else if (pulse.status === 'failed') {
      toast.error(
        pulse.error ? `O pulso falhou: ${pulse.error}` : 'O pulso falhou.'
      )
      setResetPulseSentSeconds(null)
    }
  }, [])

  useServicesModemResetPulse(data.id, watchingResetPulse, onResetPulseUpdate)

  useEffect(() => {
    if (resetPulseSentSeconds === null) return

    const timer = setTimeout(
      () => {
        toast.error('O modem não confirmou o fim do pulso.')
        setResetPulseSentSeconds(null)
      },
      (resetPulseSentSeconds + RESET_PULSE_GRACE_SECONDS) * 1000
    )

    return () => clearTimeout(timer)
  }, [resetPulseSentSeconds])

  const items = useMemo(
    () => [
      {
        Icon: <IconChartLine size={14} />,
        label: 'Painel',
        fn: () => navigate(`${MODEMS_PATH}/${data.id}`, { state: { from: origin } })
      },
      {
        Icon: <IconPencil size={14} />,
        label: 'Editar dados',
        fn: () =>
          navigate(`${MODEMS_PATH}/${data.id}/edit`, { state: { from: origin } })
      },
      {
        Icon: <IconMapPin size={14} />,
        label: 'Vincular à instalação',
        fn: onLinkSite
      },
      {
        Icon: <IconSettings size={14} />,
        label: 'Ver settings',
        fn: () =>
          navigate(`${MODEMS_PATH}/${data.id}/settings`, { state: { from: origin } })
      },
      {
        Icon: <IconDeviceLaptop size={14} />,
        label: 'Rede e dispositivos',
        fn: () =>
          navigate(`${MODEMS_PATH}/${data.id}/clients`, { state: { from: origin } })
      },
      {
        Icon: <IconKey size={14} />,
        label: 'Código de provisionamento',
        fn: () => setModalCode(true)
      },
      {
        Icon: <IconBulb size={14} />,
        label: 'Identificar',
        fn: () =>
          toast.promise(identify({ data: {} }), {
            loading: 'Enviando ao modem...',
            success: (result: { sent?: boolean }) =>
              result?.sent
                ? 'O LED do modem vai piscar por 10 segundos.'
                : 'O modem não está conectado à plataforma.',
            error: 'Não foi possível identificar o modem.'
          })
      },
      {
        Icon: <IconBolt size={14} />,
        label: watchingResetPulse
          ? 'Pulso de reset em execução...'
          : 'Pulso de reset',
        fn: () => {
          if (!watchingResetPulse) setModalResetPulse(true)
        }
      }
    ],
    [navigate, data.id, origin, identify, onLinkSite, watchingResetPulse]
  )

  return (
    <>
      <RowOptions items={items} />

      <ModalSettingsCode
        modemId={data.id}
        serialNumber={data.serialNumber}
        open={modalCode}
        onClose={() => setModalCode(false)}
      />

      <ModalResetPulse
        modemId={data.id}
        serialNumber={data.serialNumber}
        open={modalResetPulse}
        onClose={() => setModalResetPulse(false)}
        onSent={setResetPulseSentSeconds}
      />
    </>
  )
}

export { ModemContextMenu }
