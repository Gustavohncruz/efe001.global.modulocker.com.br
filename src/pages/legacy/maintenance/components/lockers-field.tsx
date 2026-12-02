import { useMemo, useState } from 'react'
import { useFormikContext } from 'formik'
import toast from 'react-hot-toast'
import { IconLayoutGrid, IconRestore } from '@tabler/icons-react'
import {
  DataTable,
  FieldCard,
  HorizontalScrollHint,
  IconButton,
  Modal
} from '@/components/common'
import { FormTitle, Select } from '@/components/form'
import { useMutate } from '@/hooks/useHttpRequest'
import { sortedModules, type MaintenanceDraft } from '@/services/legacy'
import type {
  ILegacyMaintenanceBox,
  ILegacyMaintenanceCatalogItem,
  ILegacyMaintenanceModulocker,
  ILegacyMaintenanceTemplate
} from '../../types'
import { CabinetDrawing } from './cabinet-drawing'

const INTERNAL_CONTROL_TAGS = new Set([255, 65535])

const isNormalizableBox = (tag?: number | null): tag is number =>
  typeof tag === 'number' &&
  Number.isInteger(tag) &&
  tag > 0 &&
  !INTERNAL_CONTROL_TAGS.has(tag)

interface NormalizeBoxesResponse {
  idMcm: number
  normalizedBoxes: number[]
  closedTransactions: number[]
}

type NormalizeTarget =
  | { scope: 'box'; tag: number }
  | { scope: 'module'; description: string; tags: number[] }

const usePostNormalizeBoxes = () => {
  const { mutate, ...rest } = useMutate('/legacy-delivery', 'POST')

  const postNormalizeBoxes = async (snmcm: string, boxes: number[]) =>
    (await mutate({
      url: `/legacy-delivery/action/mcm/${snmcm}/normalize-box`,
      data: { boxes }
    })) as NormalizeBoxesResponse

  return { mutate: postNormalizeBoxes, ...rest }
}

export const LockersField = ({
  data,
  templates,
  boxParameters
}: {
  data: ILegacyMaintenanceModulocker
  templates?: ILegacyMaintenanceTemplate[]
  boxParameters?: ILegacyMaintenanceCatalogItem[]
}) => {
  const { values } = useFormikContext<MaintenanceDraft>()
  const modules = sortedModules(data)
  const [current, setCurrent] = useState(modules[0]?.legacyId)
  const [normalizeTarget, setNormalizeTarget] =
    useState<NormalizeTarget | null>(null)

  const module = modules.find((item) => item.legacyId === current)
  const serialNumber = (
    values.modulocker?.serialNumber ??
    data.serialNumber ??
    ''
  ).trim()

  const { mutate: normalizeBoxes, isLoading: normalizing } =
    usePostNormalizeBoxes()

  const boxIndex = (box: ILegacyMaintenanceBox) =>
    values.boxes.findIndex((draft) => draft.tag === box.tag)

  const parameterOptions = (boxParameters ?? []).map((item) => ({
    value: String(item.id),
    label: item.name
  }))

  const moduleNormalizableTags = useMemo(
    () =>
      (module?.boxes ?? [])
        .map((box) => box.tag)
        .filter(isNormalizableBox),
    [module]
  )

  const handleConfirmNormalize = () => {
    if (!normalizeTarget || !serialNumber) return

    const boxes =
      normalizeTarget.scope === 'box'
        ? [normalizeTarget.tag]
        : normalizeTarget.tags

    toast
      .promise(normalizeBoxes(serialNumber, boxes), {
        loading: 'Enfileirando normalização...',
        success: (res) => {
          const count = res?.normalizedBoxes?.length ?? 0
          return count > 0
            ? `${count} box(es) normalizado(s) com sucesso`
            : 'Nenhum box elegível encontrado'
        },
        error: 'Erro ao normalizar box(es)'
      })
      .then(() => setNormalizeTarget(null))
  }

  const modalText = useMemo(() => {
    if (!normalizeTarget) return ''

    if (normalizeTarget.scope === 'box') {
      return `Deseja realmente normalizar o box ${normalizeTarget.tag}? Eventuais locações e transações abertas neste box serão encerradas.`
    }

    const targetLabel = normalizeTarget.description
      ? `do armário "${normalizeTarget.description}"`
      : 'deste armário'

    return `Deseja realmente normalizar todos os ${normalizeTarget.tags.length} boxes ${targetLabel}? Eventuais locações e transações abertas serão encerradas.`
  }, [normalizeTarget])

  return (
    <>
      <FormTitle title="Armários" icon={<IconLayoutGrid size={20} />} />
      {modules.length > 0 && (
        <HorizontalScrollHint wheel>
          <CabinetDrawing
            modules={modules}
            templates={templates}
            selectedId={current}
            onSelect={(item) => setCurrent(item.legacyId)}
          />
        </HorizontalScrollHint>
      )}

      {module && (
        <div className="grid grid-cols-3 gap-3">
          <FieldCard label="Armário" value={module.description || '-'} />
          <FieldCard label="Modelo" value={module.template?.name ?? '-'} />
          <FieldCard label="Bridge" value={module.bridgeAddr ?? '-'} />
        </div>
      )}

      {module && (
        <div>
          <DataTable<ILegacyMaintenanceBox>
            data={module.boxes ?? []}
            getRowKey={(box) => String(box.legacyId)}
            paginated={false}
            maxBodyHeight={350}
            minWidth={560}
            emptyMessage="Nenhuma porta neste armário"
            headerAction={
              serialNumber && moduleNormalizableTags.length > 0 ? (
                <IconButton
                  aria-label="Normalizar todos os boxes deste armário"
                  title="Normalizar todos os boxes deste armário"
                  disabled={normalizing}
                  onClick={() =>
                    setNormalizeTarget({
                      scope: 'module',
                      description: module.description || '',
                      tags: moduleNormalizableTags
                    })
                  }
                >
                  <IconRestore size={18} />
                </IconButton>
              ) : undefined
            }
            columns={[
              {
                id: 'tag',
                header: 'Box',
                width: 80,
                align: 'center',
                cell: (box) => (INTERNAL_CONTROL_TAGS.has(box.tag) ? '' : box.tag)
              },
              {
                id: 'parameter',
                header: 'Parâmetro',
                cell: (box) => (
                  <Select
                    name={`boxes.${boxIndex(box)}.parameterId`}
                    options={parameterOptions}
                    aria-label={`Parâmetro do box ${box.tag}`}
                  />
                )
              },
              {
                id: 'column',
                header: 'Coluna',
                width: 90,
                align: 'center',
                cell: (box) => box.column ?? '-'
              },
              {
                id: 'row',
                header: 'Linha',
                width: 90,
                align: 'center',
                cell: (box) => box.row ?? '-'
              },
              {
                id: 'size',
                header: 'Tamanho',
                width: 100,
                align: 'center',
                cell: (box) => box.size?.name ?? '-'
              }
            ]}
            renderRowAction={(box) => {
              if (!serialNumber || !isNormalizableBox(box.tag)) return null

              return (
                <IconButton
                  aria-label={`Normalizar box ${box.tag}`}
                  title={`Normalizar box ${box.tag}`}
                  disabled={normalizing}
                  onClick={() =>
                    setNormalizeTarget({ scope: 'box', tag: box.tag })
                  }
                >
                  <IconRestore size={16} />
                </IconButton>
              )
            }}
          />
        </div>
      )}

      <Modal
        open={normalizeTarget !== null}
        title="Normalizar box"
        text={modalText}
        Icon={<IconRestore size={24} />}
        confirmText="Normalizar"
        onClose={() => setNormalizeTarget(null)}
        onConfirm={handleConfirmNormalize}
      />
    </>
  )
}