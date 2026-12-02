import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { IconRefresh } from '@tabler/icons-react'
import { ModalContainer } from '@/components/common'
import { Input, Select } from '@/components/form'
import { useTheme } from '@/theme'
import type { SimChip } from '@/pages/dashboard/types'
import {
  MOBILE_CONNECTION_TYPES,
  type ConnectionType,
  type ICondoModulockerResponse
} from '../../types'
import {
  useGetModulockerBySerial,
  useModulockerConnectionService,
  useModulockerSimService
} from '../services'

const CONNECTION_OPTIONS: { value: ConnectionType; label: string }[] = [
  { value: 'Ethernet', label: 'Cabo (Ethernet)' },
  { value: 'Wifi', label: 'Wi-Fi' },
  { value: 'Modem', label: 'Modem' },
  { value: 'MobileNetwork', label: 'Rede móvel (chip)' }
]

const ICCID_PATTERN = /^\d{19,20}$/

interface DialogModulockerConnectionProps {
  open: boolean
  onClose: () => void
  data: ICondoModulockerResponse
  refetch?: () => void
}

const mb = (value: number | null) =>
  value === null ? '—' : `${value.toLocaleString('pt-BR')} MB`

/**
 * Carrega o cadastro antes de abrir o formulário: a linha da listagem vem do
 * índice de busca e pode não trazer a conexão, e abrir com o valor errado
 * salvaria por cima do chip cadastrado.
 */
const DialogModulockerConnection = ({
  open,
  onClose,
  data,
  refetch
}: DialogModulockerConnectionProps) => {
  const { modulocker, loadingModulocker } = useGetModulockerBySerial(
    open ? data.serialNumber : undefined
  )

  if (!open) return null

  const cadastro = modulocker ?? data

  return (
    <ConnectionForm
      key={`${cadastro.serialNumber}:${cadastro.connectionType ?? ''}:${cadastro.simcardNumber ?? ''}`}
      cadastro={cadastro}
      carregando={loadingModulocker}
      onClose={onClose}
      refetch={refetch}
    />
  )
}

interface ConnectionFormProps {
  cadastro: ICondoModulockerResponse
  carregando: boolean
  onClose: () => void
  refetch?: () => void
}

const ConnectionForm = ({
  cadastro,
  carregando,
  onClose,
  refetch
}: ConnectionFormProps) => {
  const { theme } = useTheme()

  const [connectionType, setConnectionType] = useState<ConnectionType>(
    cadastro.connectionType ?? 'Ethernet'
  )
  const [simcardNumber, setSimcardNumber] = useState(
    cadastro.simcardNumber ?? ''
  )

  const { chip, loadingChip, refreshChip } = useModulockerSimService(
    cadastro.serialNumber
  )
  const { putConnection, savingConnection, syncSim, syncingSim } =
    useModulockerConnectionService()

  const usaChip = MOBILE_CONNECTION_TYPES.includes(connectionType)
  const iccidInvalido = usaChip && !ICCID_PATTERN.test(simcardNumber.trim())

  const handleConfirm = () => {
    toast
      .promise(
        putConnection({
          serialNumber: cadastro.serialNumber,
          connectionType,
          simcardNumber: usaChip ? simcardNumber.trim() : null
        }),
        {
          loading: 'Salvando...',
          success: 'Conexão atualizada com sucesso!',
          error: (err) =>
            err?.response?.data?.message ?? 'Erro ao atualizar a conexão.'
        }
      )
      .then(() => {
        refetch?.()
        onClose()
      })
  }

  const handleSync = () => {
    toast
      .promise(syncSim(), {
        loading: 'Consultando a operadora...',
        success: 'Consumo dos chips atualizado!',
        error: (err) =>
          err?.response?.data?.message ?? 'Falha ao consultar a operadora.'
      })
      .then(() => refreshChip())
  }

  return (
    <ModalContainer
      title="Conexão e chip"
      open
      onClose={onClose}
      size="lg"
      onConfirm={handleConfirm}
      confirmText="Salvar"
      confirmDisabled={iccidInvalido || carregando}
      loading={savingConnection}
    >
      <div className="flex flex-col gap-4">
        <Select
          label="Tipo de conexão"
          options={CONNECTION_OPTIONS}
          value={connectionType}
          onChange={(value) => setConnectionType(value as ConnectionType)}
          required
        />

        {usaChip && (
          <Input
            name="simcardNumber"
            label="Número do SIM (ICCID)"
            value={simcardNumber}
            onChange={(event) =>
              setSimcardNumber(event.target.value.replace(/\D/g, ''))
            }
            maxLength={20}
            inputMode="numeric"
            warning={iccidInvalido ? 'O ICCID tem 19 ou 20 dígitos' : undefined}
            required
          />
        )}

        {usaChip && (
          <SimPanel
            chip={chip}
            loading={loadingChip}
            syncing={syncingSim}
            onSync={handleSync}
            cadastrado={!!cadastro.simcardNumber}
            theme={theme}
          />
        )}
      </div>
    </ModalContainer>
  )
}

interface SimPanelProps {
  chip?: SimChip
  loading: boolean
  syncing: boolean
  cadastrado: boolean
  onSync: () => void
  theme: ReturnType<typeof useTheme>['theme']
}

/** Leitura da operadora: só mostra, quem escreve é a coleta do watchman. */
const SimPanel = ({
  chip,
  loading,
  syncing,
  cadastrado,
  onSync,
  theme
}: SimPanelProps) => {
  const linhas = useMemo(
    () =>
      chip
        ? [
            ['Operadora', chip.carrier ?? '—'],
            ['Rede', chip.carrierAgent ?? '—'],
            ['Linha', chip.phoneNumber ?? '—'],
            ['Tecnologia', chip.technology ?? '—'],
            ['Plano', mb(chip.planoMb)],
            ['Consumo', mb(chip.consumoMb)],
            ['Saldo', mb(chip.saldoMb)],
            ['Situação', chip.situacao ?? '—'],
            ['Tráfego', chip.trafego ?? '—'],
            [
              'Última leitura',
              new Date(chip.fetchedAt).toLocaleString('pt-BR')
            ]
          ]
        : [],
    [chip]
  )

  return (
    <div
      className="rounded-lg border p-3"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className="text-xs font-semibold uppercase"
          style={{ color: theme.text.opacity }}
        >
          Dados da operadora
        </span>
        <button
          type="button"
          onClick={onSync}
          disabled={syncing}
          className="inline-flex items-center gap-1 border-0 bg-transparent text-xs font-semibold cursor-pointer disabled:opacity-40"
          style={{ color: theme.decoration.main }}
        >
          <IconRefresh size={14} />
          Atualizar agora
        </button>
      </div>

      {loading && (
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Carregando...
        </span>
      )}

      {!loading && !chip && (
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          {cadastrado
            ? 'Chip cadastrado sem leitura na operadora — use "Atualizar agora".'
            : 'Salve o ICCID para o watchman começar a monitorar o chip.'}
        </span>
      )}

      {!loading && chip?.semDadoVeye && (
        <span className="text-sm" style={{ color: theme.text.warning }}>
          Chip não encontrado na operadora. Confira o ICCID cadastrado.
        </span>
      )}

      {!loading && chip && !chip.semDadoVeye && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          {linhas.map(([rotulo, valor]) => (
            <div key={rotulo} className="flex justify-between gap-2">
              <dt style={{ color: theme.text.opacity }}>{rotulo}</dt>
              <dd className="font-medium">{valor}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

export { DialogModulockerConnection }
