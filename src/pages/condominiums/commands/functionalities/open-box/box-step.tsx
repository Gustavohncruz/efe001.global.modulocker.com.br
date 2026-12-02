import { useMemo, type CSSProperties, type FC } from 'react'
import { IconBox, IconDatabaseOff } from '@tabler/icons-react'
import { BuilderLocker, EmptyState } from '@/components/common'
import { FormTitle } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { moduleToBoxes } from '@/pages/condominiums/helpers'
import type {
  IGetStatusBoxes,
  IGetStatusModules
} from '@/pages/condominiums/control-panel/types'
import { useTheme, withAlpha } from '@/theme'

interface BoxStepProps {
  modules: IGetStatusModules[]
  loading: boolean
  selected?: number
  onSelect: (tag: number) => void
  onNext: () => void
}

/**
 * @param modules módulos do status, na ordem do equipamento
 * @returns o desenho de cada módulo com a numeração contínua entre módulos e
 * os boxes de cada um na ordem em que o desenho os numera (por `slot`)
 */
const toLockerSets = (modules: IGetStatusModules[]) => {
  let startKey = 1

  return modules.map((module) => {
    const boxes = [...(module.boxes ?? [])].sort((a, b) => a.slot - b.slot)
    const set = { data: moduleToBoxes(module), startKey, boxes }
    startKey += boxes.length
    return set
  })
}

const BoxStep: FC<BoxStepProps> = ({
  modules,
  loading,
  selected,
  onSelect,
  onNext
}) => {
  const { theme } = useTheme()

  const sets = useMemo(() => toLockerSets(modules), [modules])

  const busyStyle: CSSProperties = {
    backgroundColor: withAlpha(theme.text.warning ?? theme.text.primary, 0.45),
    cursor: 'not-allowed'
  }

  const legend = [
    {
      label: 'Vazio',
      style: { border: `1px solid ${theme.border.secondary}` }
    },
    { label: 'Com encomenda', style: busyStyle },
    {
      label: 'Selecionado',
      style: { border: `2px solid ${theme.decoration.main}` }
    }
  ]

  return (
    <FormWrapper
      initialValues={{}}
      onSubmit={onNext}
      onConfirm={onNext}
      confirmLabel="Próximo"
      confirmDisabled={selected === undefined}
    >
      <FormTitle
        title="Escolha o box que vai abrir"
        icon={<IconBox size={20} />}
      />
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        Só boxes vazios podem ser abertos por aqui. Box com encomenda aparece
        bloqueado.
      </span>

      <div
        className="flex flex-wrap gap-4 text-xs"
        style={{ color: theme.text.opacity }}
      >
        {legend.map(({ label, style }) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="h-3.5 w-3.5 rounded-sm"
              style={style}
            />
            {label}
          </span>
        ))}
      </div>

      {!sets.length && !loading ? (
        <EmptyState
          message="Não foi possível ler os boxes do equipamento"
          icon={<IconDatabaseOff size={40} />}
        />
      ) : (
        <div className="flex items-start gap-4 overflow-x-auto pb-2">
          {sets.map(({ data, startKey, boxes }, index) => {
            const boxAt = (key: number): IGetStatusBoxes | undefined =>
              boxes[key - startKey]

            const selectedKey = boxes.findIndex((box) => box.tag === selected)

            return (
              <div key={index} className="flex shrink-0 flex-col gap-1">
                <BuilderLocker
                  data={data}
                  size="md"
                  startKey={startKey}
                  inertEmptyCells
                  selectedBox={
                    selectedKey === -1 ? undefined : startKey + selectedKey
                  }
                  boxStyle={(key) =>
                    boxAt(key)?.delivery ? busyStyle : undefined
                  }
                  onBoxClick={(key) => {
                    const box = boxAt(key)
                    if (box && !box.delivery) onSelect(box.tag)
                  }}
                />
                <span
                  className="text-center font-mono text-xs"
                  style={{ color: theme.text.opacity }}
                >
                  Módulo {index + 1}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </FormWrapper>
  )
}

export { BoxStep }
