import { useEffect, useMemo, useRef, useState, type FC } from 'react'
import { Formik, Form } from 'formik'
import toast from 'react-hot-toast'
import {
  IconAlertTriangle,
  IconBuildingCommunity,
  IconKey,
  IconUser
} from '@tabler/icons-react'
import {
  CodeValue,
  Modal,
  SelectSheet,
  type SelectSheetOption
} from '@/components/common'
import { Button, Input, Label, Select, Switch } from '@/components/form'
import { useTheme } from '@/theme'
import { CommandPanel } from '../../components'
import { seedDeliverySchema } from '../../schema'
import { useServicesSeedDelivery } from '../../services'
import type { ITransactionsResponse } from '@/pages/condominiums/types'
import type { ISeedDeliveryResponse, SeedDeliveryFlag } from '../../types'
import { BoxPicker } from './box-picker'
import { ResultCard } from './result-card'

interface SeedDeliveryProps {
  serialNumber: string
  condoId: string
}

interface SeedDeliveryForm {
  unitId: string
  withResident: boolean
  residentId: string
  flag: string
  port: number | ''
  obs: string
  openDoor: boolean
  openToken: string
}

const INITIAL: SeedDeliveryForm = {
  unitId: '',
  withResident: false,
  residentId: '',
  flag: '',
  port: '',
  obs: '',
  openDoor: false,
  openToken: ''
}

const FLAG_OPTIONS = [
  { value: '', label: 'Regular' },
  { value: 'food', label: 'Alimento' },
  { value: 'ifood', label: 'iFood' },
  { value: 'correios', label: 'Correios' }
]

const STATUS_POLL_MS = 3000
const STATUS_TIMEOUT_MS = 60000
const OPEN_DOOR_CONFIRM_SECS = 3

const SeedDelivery: FC<SeedDeliveryProps> = ({ serialNumber, condoId }) => {
  const { theme } = useTheme()

  const [unitId, setUnitId] = useState('')
  const [result, setResult] = useState<ISeedDeliveryResponse | null>(null)
  const [delivery, setDelivery] = useState<ITransactionsResponse>()
  const [waiting, setWaiting] = useState(false)
  const [pending, setPending] = useState<SeedDeliveryForm | null>(null)

  const pollRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pollGenRef = useRef(0)

  const {
    boxes,
    units,
    residents,
    refreshBoxes,
    getOpenToken,
    postSeedDelivery,
    getDeliveryStatus,
    loadingBoxes,
    refreshingBoxes,
    loadingUnits,
    loadingResidents,
    loadingToken,
    seeding
  } = useServicesSeedDelivery(serialNumber, condoId, unitId)

  useEffect(
    () => () => {
      pollGenRef.current += 1
      clearTimeout(pollRef.current)
    },
    []
  )

  const unitOptions = useMemo<SelectSheetOption[]>(
    () =>
      units.map((unit) => ({
        value: unit.id,
        title: unit.values.join(' · '),
        meta: unit.hasUser ? 'com morador' : 'sem morador'
      })),
    [units]
  )

  const residentOptions = useMemo<SelectSheetOption[]>(
    () =>
      residents.map((resident) => ({
        value: resident.id,
        title: resident.name,
        subtitle: resident.phone,
        meta: resident.status
      })),
    [residents]
  )

  /**
   * @param port porta semeada, usada para achar a encomenda no ews006
   * @param deliveryId uuid devolvido pelo equipamento, conferido antes de exibir
   */
  const watchDelivery = (port: number, deliveryId: string | null) => {
    const startedAt = Date.now()
    const generation = ++pollGenRef.current

    setWaiting(true)

    // Reagenda a cada ciclo em vez de usar setInterval: a consulta pode demorar
    // mais que o intervalo, e a geração descarta a resposta de um envio anterior
    // que ainda estava em voo.
    const tick = async () => {
      const found = await getDeliveryStatus(serialNumber, port)

      if (generation !== pollGenRef.current) return

      if (found && (!deliveryId || found.id === deliveryId)) {
        setDelivery(found)
        setWaiting(false)
        return
      }

      if (Date.now() - startedAt > STATUS_TIMEOUT_MS) {
        setWaiting(false)
        return
      }

      pollRef.current = setTimeout(tick, STATUS_POLL_MS)
    }

    pollRef.current = setTimeout(tick, STATUS_POLL_MS)
  }

  const seed = async (values: SeedDeliveryForm) => {
    setResult(null)
    setDelivery(undefined)
    pollGenRef.current += 1
    clearTimeout(pollRef.current)

    const response = await toast
      .promise(
        postSeedDelivery({
          serialNumber,
          mode: values.withResident ? 'resident' : 'unit',
          unitId: values.unitId,
          ...(values.withResident ? { residentId: values.residentId } : {}),
          port: Number(values.port),
          ...(values.flag ? { flag: values.flag as SeedDeliveryFlag } : {}),
          ...(values.obs ? { obs: values.obs } : {}),
          ...(values.openDoor ? { openToken: values.openToken } : {})
        }),
        {
          loading: 'Semeando a encomenda...',
          success: 'Comando enviado ao equipamento.',
          error: 'Não foi possível semear a encomenda.'
        }
      )
      .catch(() => undefined)

    if (!response) return

    setResult(response)
    refreshBoxes()

    if (!response.ok) {
      toast.error(response.message)
      return
    }

    watchDelivery(response.port, response.deliveryId)
  }

  /**
   * Abrir a porta consome o token de uso único e move uma porta física, então
   * passa antes pela confirmação. Sem abertura, o envio segue direto.
   */
  const handleSubmit = async (values: SeedDeliveryForm) => {
    if (values.openDoor) {
      setPending(values)
      return
    }

    await seed(values)
  }

  return (
    <CommandPanel
      title="Semear entrega"
      loading={loadingBoxes}
      refreshing={refreshingBoxes}
      onAction={() => refreshBoxes()}
    >
      <Formik
        initialValues={INITIAL}
        validationSchema={seedDeliverySchema}
        onSubmit={handleSubmit}
      >
        {({ values, setFieldValue, isValid, dirty }) => (
          <Form className="flex w-full flex-col gap-4">
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              Cria uma encomenda com os mesmos dados de uma entrega pela tela,
              sem interagir com o Modulocker. Serve para realocar encomendas
              numa visita técnica. A senha e o QR Code continuam vindo do
              servidor.
            </span>

            <div className="flex flex-col gap-1">
              <Label label="Unidade habitacional" required />
              <SelectSheet
                value={values.unitId}
                options={unitOptions}
                onChange={(id) => {
                  setFieldValue('unitId', id)
                  setFieldValue('residentId', '')
                  setUnitId(id)
                }}
                icon={<IconBuildingCommunity size={22} />}
                sheetTitle="Selecionar unidade"
                placeholder="Selecione a unidade"
                searchPlaceholder="Buscar por bloco, apartamento..."
                countLabel={(total) => `${total} unidades no condomínio`}
                emptyText="Nenhuma unidade encontrada"
                loading={loadingUnits}
              />
            </div>

            <Switch name="withResident" label="Adicionar morador" />

            {values.withResident && (
              <div className="flex flex-col gap-1">
                <Label label="Morador" required />
                <SelectSheet
                  value={values.residentId}
                  options={residentOptions}
                  onChange={(id) => setFieldValue('residentId', id)}
                  icon={<IconUser size={22} />}
                  sheetTitle="Selecionar morador"
                  placeholder={
                    values.unitId
                      ? 'Selecione o morador'
                      : 'Escolha a unidade primeiro'
                  }
                  searchPlaceholder="Buscar por nome ou telefone..."
                  countLabel={(total) => `${total} moradores nesta unidade`}
                  emptyText="Nenhum morador nesta unidade"
                  loading={loadingResidents}
                />
              </div>
            )}

            <div className="w-full md:w-1/3">
              <Select
                name="flag"
                label="Natureza da encomenda"
                options={FLAG_OPTIONS}
              />
            </div>

            <BoxPicker
              boxes={boxes}
              value={values.port === '' ? undefined : Number(values.port)}
              flag={(values.flag || undefined) as SeedDeliveryFlag | undefined}
              loading={loadingBoxes}
              onChange={(tag) => {
                const box = boxes.find((item) => item.tag === tag)

                if (box && !box.available) {
                  toast.error(`A porta ${tag} não está disponível.`)
                  return
                }

                setFieldValue('port', tag)
              }}
            />

            <Input name="obs" label="Observação" placeholder="Opcional" />

            <Switch name="openDoor" label="Abrir a porta ao semear" />

            {values.openDoor && (
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  label="Obter token"
                  variant="outline"
                  icon={<IconKey size={18} />}
                  disabled={loadingToken}
                  onClick={() =>
                    getOpenToken(serialNumber).then((token) => {
                      if (!token) return
                      setFieldValue('openToken', token.token)
                      toast.success(
                        `Token válido por ${token.expiresInSecs} segundos.`
                      )
                    })
                  }
                />
                {values.openToken && (
                  <CodeValue valueType="copy">{values.openToken}</CodeValue>
                )}
              </div>
            )}

            <div>
              <Button
                type="submit"
                label="Enviar"
                variant="primary"
                disabled={!isValid || !dirty || seeding}
              />
            </div>
          </Form>
        )}
      </Formik>

      {result && (
        <div className="mt-4">
          <ResultCard result={result} delivery={delivery} waiting={waiting} />
        </div>
      )}

      <Modal
        title="Abrir a porta agora?"
        open={!!pending}
        size="md"
        Icon={<IconAlertTriangle size={22} color={theme.text.warning} />}
        confirmText="Semear e abrir"
        confirmDelaySecs={OPEN_DOOR_CONFIRM_SECS}
        onClose={() => setPending(null)}
        onConfirm={() => {
          const values = pending

          setPending(null)

          if (values) seed(values)
        }}
      >
        <div className="flex flex-col gap-2">
          <p>
            A porta <strong>{pending?.port}</strong> do Modulocker{' '}
            <strong>{serialNumber}</strong> vai abrir fisicamente assim que você
            confirmar.
          </p>
          <p>
            O token de abertura é de uso único: confirmando, ele é consumido e
            um novo precisa ser pedido para tentar de novo.
          </p>
        </div>
      </Modal>
    </CommandPanel>
  )
}

export { SeedDelivery }
