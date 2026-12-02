import { useEffect, useMemo, useState, type FC } from 'react'
import {
  IconCornerDownRight,
  IconPlus,
  IconSitemap,
  IconX,
} from '@tabler/icons-react'
import { Button, Select } from '@/components/form'
import { FormTitle } from '@/components/form/view-components/title'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type {
  ComplementEntry,
  IComplementKind,
  IComplementTypesPayload,
} from '../../../types'
import { useComplementsStore } from '../store'
import {
  addComplementEntry,
  buildComplementTree,
  removeComplementEntry,
  toComplementTypesPayload,
  type ComplementTreeNode,
} from '../transformers/complement-type'

interface TreeNodeViewProps {
  node: ComplementTreeNode
  depth: number
  onRemove: (label: string) => void
}

const TreeNodeView: FC<TreeNodeViewProps> = ({ node, depth, onRemove }) => {
  const { theme } = useTheme()
  const isLeaf = node.children.length === 0
  return (
    <div style={{ paddingLeft: depth > 0 ? 24 : 0 }}>
      <div className="flex items-center gap-2 py-1">
        {depth > 0 && (
          <IconCornerDownRight size={16} style={{ color: '#FF6500' }} />
        )}
        <div
          className="flex items-center gap-2 rounded-lg border px-3 py-1"
          style={{ borderColor: theme.border.secondary }}
        >
          <span
            className="text-sm font-semibold uppercase"
            style={{ color: theme.text.primary }}
          >
            {node.label}
          </span>
          {isLeaf && (
            <button
              type="button"
              onClick={() => onRemove(node.label)}
              className="rounded p-0.5 hover:bg-black/5"
              aria-label={`Remover ${node.label}`}
            >
              <IconX size={16} className="text-red-500" />
            </button>
          )}
        </div>
      </div>
      {node.children.map((child) => (
        <TreeNodeView
          key={child.label}
          node={child}
          depth={depth + 1}
          onRemove={onRemove}
        />
      ))}
    </div>
  )
}

interface FormComplementTypeProps {
  condoId: string
  data?: ComplementEntry[]
  complementKinds: IComplementKind[]
  loading?: boolean
  onSubmit: (values: IComplementTypesPayload) => void
  onCancel?: () => void
}

/** Etapa 1: definição hierárquica dos tipos de complemento do condomínio. */
const FormComplementType: FC<FormComplementTypeProps> = ({
  condoId,
  data,
  complementKinds,
  loading = false,
  onSubmit,
  onCancel,
}) => {
  const { theme } = useTheme()
  const [complement, setComplement] = useState('')

  const {
    data: { complementTypes, setComplementTypes },
  } = useComplementsStore()

  const tree = useMemo(
    () => buildComplementTree(complementTypes),
    [complementTypes]
  )

  const selectOptions = useMemo(
    () => complementKinds.map(({ value }) => ({ label: value, value })),
    [complementKinds]
  )

  const handleAdd = () => {
    const kind = complementKinds.find((k) => k.value === complement)
    if (!kind) return
    const next = addComplementEntry(complementTypes, complement, kind.id)
    if (next === complementTypes) return
    setComplementTypes(next)
    setComplement('')
  }

  const handleRemove = (label: string) =>
    setComplementTypes(removeComplementEntry(complementTypes, label))

  const handleSubmit = () =>
    onSubmit(toComplementTypesPayload(complementTypes, condoId))

  useEffect(() => {
    if (data) setComplementTypes(data)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  return (
    <FormWrapper
      initialValues={{}}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      confirmLabel="Próximo"
      loading={loading}
    >
      <FormTitle
        title="Configuração do Complemento"
        icon={<IconSitemap size={20} />}
      />

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Select
            label="Nome do Complemento"
            value={complement}
            onChange={setComplement}
            options={selectOptions}
            placeholder="Selecione"
          />
        </div>
        <Button
          label="Adicionar"
          variant="primary"
          onClick={handleAdd}
          disabled={!complement.trim()}
          icon={<IconPlus size={16} />}
        />
      </div>

      <div>
        {complementTypes.length === 0 ? (
          <p className="mt-2 text-sm" style={{ color: theme.text.opacity }}>
            Nenhum complemento adicionado
          </p>
        ) : (
          <div
            className="mt-2 rounded-lg border border-dashed p-3"
            style={{ borderColor: theme.border.secondary }}
          >
            {tree.map((node) => (
              <TreeNodeView
                key={node.label}
                node={node}
                depth={0}
                onRemove={handleRemove}
              />
            ))}
          </div>
        )}
      </div>
    </FormWrapper>
  )
}

export { FormComplementType }
