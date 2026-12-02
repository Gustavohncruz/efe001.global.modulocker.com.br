import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { IconPencil, IconTrash } from '@tabler/icons-react'
import { IconButton, Modal, ModalContainer } from '@/components/common'
import { Button, Input, InputMask, Select } from '@/components/form'
import { brPhoneMask } from '@/constants'
import { useTheme } from '@/theme'
import { fixNameCase, formatPhone } from '@/utils'
import type {
  ICondoResidentBulkItem,
  ICondoResidentResponse
} from '../../types'
import {
  useAccountResidentsService,
  useGetUnitKindsService,
  useResidentsBulkServices
} from '../services'
import { useServicesCondoSelectOptions } from '../../helpers/condo-options'
import { UnitFieldsTypedLeaf } from './unit-fields-typed-leaf'

interface ResidentsBulkModalProps {
  onClose: () => void
  onSaved: () => void
  /** Fixa o condomínio (listagem escopada). Sem ele, a tela pede qual é. */
  condoId?: string
  /** Presente → edição dos destinatários daquele telefone; ausente → cadastro. */
  resident?: ICondoResidentResponse
}

const EMPTY_DRAFT = { id: undefined as string | undefined, name: '', units: [] }

const onlyDigits = (value: string) => value.replace(/\D/g, '')

/**
 * Cadastro e edição dos destinatários de um telefone, para o operador.
 *
 * Um telefone, N nomes, um complemento por nome: a conta é do telefone e cada
 * nome é um destinatário dela. Por isso a tela monta a lista inteira antes de
 * enviar — o back recebe os N numa chamada só, e é o que garante que os dois
 * sincronismos saiam uma vez para o conjunto, não um por nome.
 */
const ResidentsBulkModal = ({
  onClose,
  onSaved,
  condoId,
  resident
}: ResidentsBulkModalProps) => {
  const { theme } = useTheme()

  const isEdit = Boolean(resident)

  const [phone, setPhone] = useState(
    resident?.phone ? formatPhone(resident.phone) : ''
  )
  const [selectedCondo, setSelectedCondo] = useState(resident?.condoId ?? '')
  // Null enquanto ninguém mexeu na lista: na edição ela é o que veio do back,
  // e guardar uma cópia em estado antes disso exigiria um efeito para copiar.
  const [editedRows, setEditedRows] = useState<ICondoResidentBulkItem[] | null>(
    resident ? null : []
  )
  const [draft, setDraft] = useState<ICondoResidentBulkItem>(EMPTY_DRAFT)
  const [confirm, setConfirm] = useState(false)

  const { condoOptions, loadingCondos } = useServicesCondoSelectOptions('new')
  const { postResidentsBulk, putResidentsBulk, loadingBulk } =
    useResidentsBulkServices()

  const targetCondo = condoId ?? resident?.condoId ?? selectedCondo

  const { unitKinds } = useGetUnitKindsService(targetCondo)

  const { bulkItems: loadedRows, loadingAccountResidents } =
    useAccountResidentsService(resident?.phone, resident?.condoId)

  const rows = editedRows ?? loadedRows

  const updateRows = (
    next: (current: ICondoResidentBulkItem[]) => ICondoResidentBulkItem[]
  ) => setEditedRows(next(rows))

  const unitLabelById = useMemo(
    () => new Map(unitKinds.map((kind) => [kind.id, kind.value])),
    [unitKinds]
  )

  const formatUnits = (units: ICondoResidentBulkItem['units']) =>
    units
      .map((unit) => `${unitLabelById.get(unit.kindId) ?? ''} ${unit.value}`.trim())
      .join(' · ')
      .toUpperCase()

  // A unidade só está completa com um valor em cada nível do condomínio — é o
  // que impede mandar um caminho pela metade, que o back completaria criando
  // uma unidade que ninguém pediu.
  const draftComplete =
    Boolean(draft.name.trim()) &&
    unitKinds.length > 0 &&
    draft.units.length === unitKinds.length &&
    draft.units.every((unit) => unit.value.trim())

  const phoneComplete = onlyDigits(phone).length >= 10

  const handleAddDraft = () => {
    if (!draftComplete) return

    updateRows((current) => [
      ...current,
      { ...draft, name: draft.name.trim().toUpperCase() }
    ])

    setDraft(EMPTY_DRAFT)
  }

  // Editar tira a linha da lista e devolve ao formulário: o "Adicionar à lista"
  // a recoloca, com o id preservado quando ela já existia no back.
  const handleEditRow = (index: number) => {
    setDraft(rows[index])
    updateRows((current) => current.filter((_, i) => i !== index))
  }

  const handleRemoveRow = (index: number) =>
    updateRows((current) => current.filter((_, i) => i !== index))

  const canSubmit = isEdit
    ? Boolean(targetCondo) && !loadingAccountResidents
    : phoneComplete && Boolean(targetCondo) && rows.length > 0

  const handleConfirm = async () => {
    const request = isEdit
      ? putResidentsBulk({
          accountId: resident?.accountId ?? '',
          condoId: targetCondo,
          residents: rows
        })
      : postResidentsBulk({
          phone: `55${onlyDigits(phone)}`,
          condoId: targetCondo,
          residents: rows
        })

    await toast.promise(request, {
      loading: isEdit ? 'Salvando destinatários...' : 'Cadastrando destinatários...',
      success: isEdit
        ? 'Destinatários atualizados com sucesso!'
        : 'Destinatários cadastrados com sucesso!',
      error: isEdit
        ? 'Falha ao atualizar os destinatários.'
        : 'Falha ao cadastrar os destinatários.'
    })

    setConfirm(false)
    onClose()
    onSaved()
  }

  return (
    <>
      <ModalContainer
        open
        size="2xl"
        title={isEdit ? 'Editar Destinatários' : 'Adicionar Destinatários'}
        confirmText="Confirmar"
        confirmDisabled={!canSubmit}
        loading={loadingBulk}
        onClose={onClose}
        onConfirm={() => setConfirm(true)}
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 md:col-span-6">
              <InputMask
                name="phone"
                label="Telefone"
                mask={brPhoneMask}
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                disabled={isEdit}
                required
              />
            </div>
            <div className="col-span-12 md:col-span-6">
              <Select
                searchable
                label="Condomínio"
                value={targetCondo}
                options={condoOptions}
                loading={loadingCondos}
                onChange={setSelectedCondo}
                disabled={isEdit || Boolean(condoId)}
                required
              />
            </div>
          </div>

          <hr style={{ borderColor: theme.border.secondary }} />

          {/* Um nome por vez: nome, complemento e "Adicionar à lista". */}
          <div className="flex flex-col gap-3">
            <Input
              name="residentName"
              label="Nome do destinatário"
              value={draft.name}
              onChange={(event) =>
                setDraft((current) => ({ ...current, name: event.target.value }))
              }
              disabled={!targetCondo}
              required
            />

            <UnitFieldsTypedLeaf
              condoId={targetCondo}
              value={draft.units}
              onChange={(units) => setDraft((current) => ({ ...current, units }))}
              disabled={!targetCondo}
            />

            <div className="flex justify-end">
              <Button
                label="Adicionar à lista"
                onClick={handleAddDraft}
                disabled={!draftComplete}
              />
            </div>
          </div>

          <hr style={{ borderColor: theme.border.secondary }} />

          {rows.length === 0 ? (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              {isEdit && loadingAccountResidents
                ? 'Carregando destinatários...'
                : 'Nenhum destinatário na lista.'}
            </span>
          ) : (
            <ul className="flex flex-col gap-2">
              {rows.map((row, index) => (
                <li
                  key={row.id ?? `${row.name}-${index}`}
                  className="flex items-center justify-between gap-3 rounded-lg px-3 py-2"
                  style={{ backgroundColor: theme.background.primary }}
                >
                  <div className="flex min-w-0 flex-col">
                    <span
                      className="truncate text-sm"
                      style={{ color: theme.text.primary }}
                    >
                      {fixNameCase(row.name)}
                    </span>
                    <span
                      className="truncate text-xs"
                      style={{ color: theme.text.opacity }}
                    >
                      {formatUnits(row.units) || 'Sem unidade'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <IconButton onClick={() => handleEditRow(index)}>
                      <IconPencil size={18} color={theme.decoration.main} />
                    </IconButton>
                    <IconButton onClick={() => handleRemoveRow(index)}>
                      <IconTrash size={18} color={theme.text.error} />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ModalContainer>

      {/* A confirmação é a última porta antes de mexer no cadastro e no
          equipamento: na edição, o que não está na lista sai do modulocker. */}
      <Modal
        open={confirm}
        title={isEdit ? 'Editar Destinatários' : 'Adicionar Destinatários'}
        text={
          isEdit
            ? `Confirma a alteração? A lista ficará com ${rows.length} destinatário(s); os removidos saem do modulocker.`
            : 'Confirma a adição?'
        }
        confirmText="Sim"
        closeText="Não"
        loading={loadingBulk}
        onClose={() => setConfirm(false)}
        onConfirm={handleConfirm}
      />
    </>
  )
}

export { ResidentsBulkModal }
