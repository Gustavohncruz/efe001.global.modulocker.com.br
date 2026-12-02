import type { FC } from 'react'
import { IconPlus, IconUser } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Button } from '@/components/form'
import { ModalContainer } from '@/components/common'
import { RESIDENT_REGISTER_TEXTS as T } from '../constants/texts'
import { useResidentRegister, useViewHistory } from '../hooks'
import type { Resident } from '../helpers'
import { SummaryHeader } from './summary-header'
import { RecipientCard } from './recipient-card'
import { RecipientForm } from './recipient-form'
import { PhoneEntry } from './phone-entry'
import { SessionActions } from './session-actions'
import { RemovableCard, ScreenTransition } from './transitions'

type View = 'home' | 'list' | 'form' | 'phone'

interface FormRegisterMobileProps {
  token: string
  initialResidents?: Resident[]
}

/** Fluxo completo mobile: home → lista → formulário. */
const FormRegisterMobile: FC<FormRegisterMobileProps> = ({
  token,
  initialResidents = []
}) => {
  const { theme } = useTheme()
  const {
    residents,
    draft,
    isEditing,
    pendingDelete,
    removingId,
    addedPhone,
    setAddedPhone,
    needsPhone,
    hasChanges,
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

  // Direção da animação de troca de tela: quem navega diz se está avançando
  // (abrir formulário, telefone) ou voltando (salvar, cancelar). O
  // gesto/botão de voltar do celular percorre as mesmas telas, já que cada
  // avanço vira uma entrada no histórico do browser.
  const { view, direction, goTo } = useViewHistory<View>('home', {
    onPop: (from) => {
      // Sair do formulário pelo gesto equivale a cancelar a edição.
      if (from === 'form') closeDraft()
    }
  })

  // Concluído o envio, volta para a tela inicial. Em caso de erro o hook já
  // exibe o toast e a lista permanece na tela para nova tentativa.
  const handleSubmit = async () => {
    if (await submit()) goTo('home', 'back')
  }

  const startNew = () => {
    openNew()
    goTo('form')
  }

  const startEdit = (resident: Resident) => {
    openEdit(resident)
    goTo('form')
  }

  const backToList = () => {
    closeDraft()
    goTo('list', 'back')
  }

  const handleSaveDraft = () => {
    saveDraft()
    goTo('list', 'back')
  }

  if (view === 'form' && draft) {
    return (
      <ScreenTransition screenKey={view} direction={direction}>
        <div className="w-full pb-4">
          <RecipientForm
            layout="mobile"
            resident={draft}
            isEditing={isEditing}
            onChange={patchDraft}
            onCancel={backToList}
            onSave={handleSaveDraft}
          />
        </div>
      </ScreenTransition>
    )
  }

  if (view === 'phone') {
    return (
      <ScreenTransition screenKey={view} direction={direction}>
        <div className="w-full pb-4">
          <PhoneEntry
            layout="mobile"
            onSave={(phone) => {
              setAddedPhone(phone)
              goTo('list', 'back')
            }}
            onCancel={() => goTo('list', 'back')}
          />
        </div>
      </ScreenTransition>
    )
  }

  if (view === 'list') {
    return (
      <ScreenTransition screenKey={view} direction={direction}>
        <div className="flex w-full flex-col gap-4 pb-4">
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

          {needsPhone && (
            <Button
              label={T.phone.addButton}
              variant="primary"
              fullWidth
              icon={<IconPlus size={18} />}
              onClick={() => goTo('phone')}
            />
          )}

          {residents.length === 0 ? (
            <div
              className="rounded-2xl border border-dashed p-8 text-center"
              style={{ borderColor: theme.border.secondary }}
            >
              <p className="text-sm" style={{ color: theme.text.opacity }}>
                {T.list.emptyMobile}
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
                    onEdit={() => startEdit(resident)}
                    onDelete={() => requestDelete(resident)}
                  />
                </RemovableCard>
              ))}
            </div>
          )}

          <Button
            label={hasChanges ? T.list.submitButton : T.list.backButton}
            variant="primary"
            fullWidth
            disabled={hasChanges && !canSubmit}
            onClick={hasChanges ? handleSubmit : () => goTo('home', 'back')}
          />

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
      </ScreenTransition>
    )
  }

  // view === 'home'
  return (
    <ScreenTransition screenKey={view} direction={direction}>
      <div className="flex w-full flex-col gap-8 pb-4">
        <SummaryHeader addedPhone={addedPhone} />

        {/* Mesmo espaçamento do "Concluir cadastro" na tela da lista. */}
        <div className="flex flex-col gap-4">
          <Button
            label={T.home.myRegister}
            variant="primary"
            fullWidth
            icon={<IconUser size={18} />}
            iconPosition="left"
            onClick={() => goTo('list')}
          />

          <SessionActions />
        </div>
      </div>
    </ScreenTransition>
  )
}

export { FormRegisterMobile }
