import { useMemo, type FC } from 'react'
import { useFormikContext } from 'formik'
import toast from 'react-hot-toast'
import * as Yup from 'yup'
import { Input, Select } from '@/components/form'
import { ModalContainer } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { MESSAGES } from '@/constants/messages'
import { useTheme } from '@/theme'
import type { INetworkNode, ISaveNetworkNodePayload } from '../../types'
import {
  useServicesAssets,
  useServicesCreateNode,
  useServicesModulockerCatalog,
  useServicesUpdateNode
} from '../services'
import { modulockerKindLabel } from './modulocker-panel-link'
import { KIND_LABELS } from './diagram-tokens'
import { parentOptions } from './diagram-model'

interface ModalSaveNodeProps {
  modemId?: string
  /** `null` cadastra; preenchido edita. */
  node: INetworkNode | null
  /** A árvore inteira, para montar a lista de pais possíveis. */
  topology: INetworkNode[]
  /** Pai sugerido ao cadastrar — o nó que estava selecionado no diagrama. */
  defaultParentId?: string
  open: boolean
  onClose: () => void
  onSaved: () => void
}

const nodeSchema = Yup.object().shape({
  name: Yup.string().trim().max(120).required(MESSAGES.validation.required),
  kind: Yup.string().required(MESSAGES.validation.required),
  link: Yup.string().required(MESSAGES.validation.required),
  parentId: Yup.string().nullable(),
  assetId: Yup.string().nullable(),
  ip: Yup.string().trim().max(20).nullable(),
  mask: Yup.string().trim().max(20).nullable(),
  gateway: Yup.string().trim().max(20).nullable(),
  mac: Yup.string().trim().max(24).nullable(),
  modulockerKind: Yup.string().nullable(),
  modulockerSerial: Yup.string().trim().max(64).nullable(),
  description: Yup.string().trim().max(200).nullable()
})

/**
 * Os campos que só valem para um Modulocker.
 *
 * Fica dentro do formulário, e não ao lado dele, porque depende do que o usuário
 * acabou de escolher em `kind` — e o catálogo de cada tipo tem endpoint próprio,
 * então buscar os quatro de uma vez traria milhares de linhas para escolher uma.
 */
const ModulockerFields: FC = () => {
  const { values } = useFormikContext<{
    kind: string
    modulockerKind?: string
  }>()

  const { catalog, loadingCatalog } = useServicesModulockerCatalog(
    values.kind === 'modulocker' ? values.modulockerKind : undefined
  )

  if (values.kind !== 'modulocker') return null

  return (
    <>
      <Select
        name="modulockerKind"
        label="Tipo de Modulocker"
        placeholder="Selecione"
        options={Object.entries(modulockerKindLabel).map(([value, label]) => ({
          label,
          value
        }))}
      />

      <Select
        name="modulockerSerial"
        label="Modulocker"
        placeholder={
          values.modulockerKind ? 'Selecione' : 'Escolha o tipo primeiro'
        }
        options={catalog.map((item) => ({
          label: item.description
            ? `${item.serialNumber} — ${item.description}`
            : item.serialNumber,
          value: item.serialNumber
        }))}
        loading={loadingCatalog}
        disabled={!values.modulockerKind}
        searchable
      />
    </>
  )
}

/**
 * Cadastra ou edita um nó da topologia.
 *
 * O pai é campo do formulário, e não arraste no diagrama: a instalação é
 * documentada por quem esteve no local com a lista na mão, e escolher de uma
 * lista é mais rápido — e mais preciso — do que acertar um alvo no desenho.
 *
 * @param modemId modem na raiz da árvore
 * @param node `null` para cadastrar, o nó para editar
 * @param topology a árvore, para a lista de pais
 * @param defaultParentId pai sugerido, vindo da seleção do diagrama
 * @param open controla a exibição
 * @param onClose fecha o modal
 * @param onSaved recarrega a topologia depois de gravar
 */
const ModalSaveNode: FC<ModalSaveNodeProps> = ({
  modemId,
  node,
  topology,
  defaultParentId,
  open,
  onClose,
  onSaved
}) => {
  const { theme } = useTheme()

  const { createNode, creatingNode } = useServicesCreateNode(modemId)
  const { updateNode, updatingNode } = useServicesUpdateNode(node?.id)

  // O inventário só é buscado com o modal aberto: ele existe para preencher um
  // campo deste formulário, e não vale uma consulta a cada carga do diagrama.
  const { assets, loadingAssets } = useServicesAssets(undefined, open)

  const parents = useMemo(
    () => parentOptions(topology, node?.id),
    [topology, node?.id]
  )

  const assetOptions = useMemo(
    () =>
      assets.map((asset) => ({
        label: [asset.brand, asset.model, asset.assetTag]
          .filter(Boolean)
          .join(' · ') || asset.kind,
        value: asset.id
      })),
    [assets]
  )

  const initialValues = {
    name: node?.name ?? '',
    kind: node?.kind ?? 'ip_camera',
    link: node?.link ?? 'ethernet',
    parentId: node?.parentId ?? defaultParentId ?? '',
    assetId: node?.assetId ?? '',
    ip: node?.ip ?? '',
    mask: node?.mask ?? '',
    gateway: node?.gateway ?? '',
    mac: node?.mac ?? '',
    modulockerKind: node?.modulockerKind ?? '',
    modulockerSerial: node?.modulockerSerial ?? '',
    description: node?.description ?? ''
  }

  const formSubmit = (values: typeof initialValues) => {
    const payload = Object.fromEntries(
      Object.entries(values).filter(([, value]) => value !== '')
    ) as unknown as ISaveNetworkNodePayload

    const request = node
      ? updateNode({ data: payload })
      : createNode({ data: payload })

    toast
      .promise(request, {
        loading: 'Salvando...',
        success: node ? 'Dispositivo atualizado!' : 'Dispositivo ligado à rede!',
        error: 'Não foi possível salvar o dispositivo.'
      })
      .then(() => {
        onSaved()
        onClose()
      })
      .catch(() => undefined)
  }

  return (
    <ModalContainer
      open={open}
      onClose={onClose}
      title={node ? 'Editar dispositivo' : 'Ligar dispositivo à rede'}
    >
      <FormWrapper
        initialValues={initialValues}
        validationSchema={nodeSchema}
        onSubmit={formSubmit}
        onCancel={onClose}
        confirmLabel="Salvar"
        loading={creatingNode || updatingNode}
        enableReinitialize
      >
        <Input
          name="name"
          label="Nome"
          required
          placeholder="Como o equipamento é chamado na operação"
        />

        <Select
          name="kind"
          label="Tipo"
          required
          options={Object.entries(KIND_LABELS).map(([value, label]) => ({
            label,
            value
          }))}
        />

        <Select
          name="parentId"
          label="Ligado em"
          placeholder="Direto no modem"
          options={parents}
        />

        <Select
          name="link"
          label="Como chega"
          required
          options={[
            { label: 'Cabo de rede', value: 'ethernet' },
            { label: 'Wi-Fi', value: 'wifi' }
          ]}
        />

        <Select
          name="assetId"
          label="Equipamento do inventário"
          placeholder="Nenhum"
          options={assetOptions}
          loading={loadingAssets}
          searchable
        />

        <Input name="ip" label="IP" placeholder="192.168.1.10" />

        <Input name="mask" label="Máscara" placeholder="255.255.255.0" />

        <Input name="gateway" label="Gateway" placeholder="192.168.1.1" />

        <Input name="mac" label="MAC" placeholder="AA:BB:CC:DD:EE:FF" />

        <ModulockerFields />

        <Input name="description" label="Observação" />

        <span className="text-sm" style={{ color: theme.text.opacity }}>
          O campo <strong>Como chega</strong> descreve a ligação com o equipamento
          logo acima, e não com o modem: uma câmera sem fio pendurada num switch
          que está no cabo continua sendo Wi-Fi.
        </span>

        <span className="text-sm" style={{ color: theme.text.opacity }}>
          O código de rastreamento é gerado no cadastro e não muda depois — ele
          vai na etiqueta colada no equipamento.
        </span>
      </FormWrapper>
    </ModalContainer>
  )
}

export { ModalSaveNode }
