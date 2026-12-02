import { useState, type FC } from 'react'
import { IconPhone, IconPlus, IconUserPlus } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Button } from '@/components/form'
import { ModalContainer } from '@/components/common'
import { RESIDENT_REGISTER_TEXTS as T } from '../constants/texts'
import { useResidentRegister } from '../hooks'
import type { Resident } from '../helpers'
import { SummaryHeader } from './summary-header'
import { RecipientCard } from './recipient-card'
import { RecipientForm } from './recipient-form'
import { PhoneEntry } from './phone-entry'
import { SessionActions } from './session-actions'
import { PanelSlot, PanelStack, RemovableCard } from './transitions'

/** Estado vazio do painel direito, quando nenhum destinatário está em edição. */
const EmptyDetail: FC<{
  needsPhone: boolean
  onNew: () => void
  onAddPhone: () => void
}> = ({ needsPhone, onNew, onAddPhone }) => {
  const { theme } = useTheme()

  return (
    <div
      className="flex h-full min-h-[320px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed p-8 text-center"
      style={{ borderColor: theme.border.secondary }}
    >
      {needsPhone ? (
        <IconPhone size={48} style={{ color: theme.text.opacity }} />
      ) : (
        <IconUserPlus size={48} style={{ color: theme.text.opacity }} />
      )}
      <div>
        <p
          className="text-base font-semibold"
          style={{ color: theme.text.primary }}
        >
          {needsPhone ? T.emptyDetail.phoneTitle : T.emptyDetail.title}
        </p>
        {!needsPhone && (
          <p className="mt-1 text-sm" style={{ color: theme.text.opacity }}>
            {T.emptyDetail.description}
          </p>
        )}
      </div>
      <Button
        label={needsPhone ? T.phone.addButton : T.emptyDetail.button}
        variant="primary"
        icon={<IconPlus size={18} />}
        onClick={needsPhone ? onAddPhone : onNew}
      />
    </div>
  )
}

type Panel = 'detail' | 'phone'

interface FormRegisterDesktopProps {
  token: string
  initialResidents?: Resident[]
}

/** Layout master-detail: lista à esquerda, formulário à direita. */
const FormRegisterDesktop: FC<FormRegisterDesktopProps> = ({
  token,
  initialResidents = []
}) => {
  const { theme } = useTheme()
  const [panel, setPanel] = useState<Panel>('detail')
  const {
    residents,
    draft,
    isEditing,
    pendingDelete,
    removingId,
    addedPhone,
    setAddedPhone,
    needsPhone,
    canSubmit,
    submit,
    openNew,
    openEdit,
    closeDraft,
    patchDraft,
    saveDraft,
    requestDelete,
    cancelDelete,
    confirmDelete,
    finishDelete
  } = useResidentRegister(token, initialResidents)

  // Salvar e cancelar limpam o rascunho, mas o formulário continua na tela
  // enquanto se fecha — guarda o último conteúdo para ele não sumir de uma vez.
  const [closingForm, setClosingForm] = useState<{
    resident: Resident
    isEditing: boolean
  } | null>(null)

  const keepClosingForm = () => {
    if (draft) setClosingForm({ resident: draft, isEditing })
  }

  const showForm = panel === 'detail' && Boolean(draft)

  const formContent = draft ? { resident: draft, isEditing } : closingForm

  // Mexer na lista devolve o painel direito ao formulário.
  const startNew = () => {
    setPanel('detail')
    openNew()
  }

  const startEdit = (resident: Resident) => {
    setPanel('detail')
    openEdit(resident)
  }

  return (
    <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-12">
      {/* Painel esquerdo: contexto + lista de destinatários */}
      <div className="flex flex-col gap-4 md:col-span-5 lg:col-span-4">
        <SummaryHeader addedPhone={addedPhone} />

        <div className="flex items-center justify-between gap-2">
          <p
            className="text-[13px] font-semibold uppercase tracking-wide"
            style={{ color: theme.text.opacity }}
          >
            {T.list.heading(residents.length)}
          </p>
          <Button
            label={T.list.addButton}
            variant="primary"
            size="sm"
            icon={<IconPlus size={16} />}
            disabled={needsPhone}
            onClick={startNew}
          />
        </div>

        {residents.length === 0 ? (
          <div
            className="rounded-2xl border border-dashed p-8 text-center"
            style={{ borderColor: theme.border.secondary }}
          >
            <p className="text-sm" style={{ color: theme.text.opacity }}>
              {T.list.emptyDesktop}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {residents.map((resident) => (
              <RemovableCard
                key={resident.id}
                open={resident.id !== removingId}
                onExited={finishDelete}
              >
                <RecipientCard
                  resident={resident}
                  selected={showForm && draft?.id === resident.id}
                  onEdit={() => startEdit(resident)}
                  onDelete={() => requestDelete(resident)}
                />
              </RemovableCard>
            ))}
          </div>
        )}

        <Button
          label={T.list.submitButton}
          variant="primary"
          fullWidth
          disabled={!canSubmit}
          onClick={submit}
        />

        <SessionActions />
      </div>

      <div className="md:col-span-7 lg:col-span-8">
        <PanelStack>
          <PanelSlot open={panel === 'phone'}>
            <PhoneEntry
              layout="desktop"
              onSave={(phone) => {
                setAddedPhone(phone)
                setPanel('detail')
              }}
              onCancel={() => setPanel('detail')}
            />
          </PanelSlot>

          <PanelSlot open={showForm}>
            {formContent && (
              <RecipientForm
                layout="desktop"
                resident={formContent.resident}
                isEditing={formContent.isEditing}
                onChange={patchDraft}
                onCancel={() => {
                  keepClosingForm()
                  closeDraft()
                }}
                onSave={() => {
                  keepClosingForm()
                  saveDraft()
                }}
              />
            )}
          </PanelSlot>

          <PanelSlot open={panel === 'detail' && !draft}>
            <EmptyDetail
              needsPhone={needsPhone}
              onNew={startNew}
              onAddPhone={() => setPanel('phone')}
            />
          </PanelSlot>
        </PanelStack>
      </div>

      <ModalContainer
        open={Boolean(pendingDelete)}
        title={T.deleteConfirm.title}
        size="sm"
        closeText={T.deleteConfirm.cancel}
        confirmText={T.deleteConfirm.confirm}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
      >
        <p className="text-sm" style={{ color: theme.text.primary }}>
          {T.deleteConfirm.message(
            pendingDelete?.name || T.recipientCard.fallbackName
          )}
        </p>
      </ModalContainer>
    </div>
  )
}

export { FormRegisterDesktop }
