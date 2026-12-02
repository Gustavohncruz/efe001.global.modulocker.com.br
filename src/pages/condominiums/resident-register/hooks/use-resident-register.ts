import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { RESIDENT_REGISTER_TEXTS as T } from '../constants/texts'
import { useServiceResidentEnroll } from '../services'
import {
  applySavedIds,
  buildResidentPayload,
  createResident,
  residentsSnapshot,
  useRegisterInfo,
  type Resident
} from '../helpers'

/**
 * Estado e regras do cadastro, comuns aos dois layouts (desktop e mobile):
 * lista de destinatários, rascunho em edição, telefone informado e envio. Cada
 * layout cuida apenas da própria navegação (painel/tela).
 */
export const useResidentRegister = (
  token: string,
  initialResidents: Resident[]
) => {
  const { id, wppKind, accountPhone, unitFields } = useRegisterInfo()
  const { putResidentEnroll, loadingResidentEnroll } = useServiceResidentEnroll()

  // Id do cadastro. Começa no que veio do session-info (vazio em cadastro novo)
  // e passa a ser o do response assim que o back gera um, para os envios
  // seguintes atualizarem em vez de criar outro cadastro.
  const [enrollId, setEnrollId] = useState(id)

  const [residents, setResidents] = useState<Resident[]>(initialResidents)
  const [draft, setDraft] = useState<Resident | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Resident | null>(null)
  // Destinatário confirmado para exclusão que ainda está saindo de cena. Só
  // deixa a lista quando a animação termina (`finishDelete`).
  const [removingId, setRemovingId] = useState<string | null>(null)
  // Telefone informado pelo usuário quando a conta não é um número. Fica
  // guardado para compor o payload do cadastro.
  const [addedPhone, setAddedPhone] = useState('')

  // Enquanto a conta for do tipo WppAccount e nenhum telefone tiver sido
  // informado, o cadastro de destinatários fica bloqueado.
  const needsPhone = wppKind === 'WppAccount' && !addedPhone

  // Telefone que vai no payload: a própria conta (Phone) ou o informado.
  const payloadPhone = wppKind === 'Phone' ? accountPhone : addedPhone

  // O cadastro só precisa ser enviado quando algo mudou desde o último estado
  // gravado — incluir telefone também o altera. O snapshot é atualizado a cada
  // envio bem-sucedido.
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    residentsSnapshot(initialResidents, '')
  )

  const hasChanges = useMemo(
    () => residentsSnapshot(residents, addedPhone) !== savedSnapshot,
    [residents, addedPhone, savedSnapshot]
  )

  const canSubmit =
    hasChanges && !needsPhone && residents.length > 0 && !loadingResidentEnroll

  // Um rascunho é edição quando já consta na lista; caso contrário é inclusão.
  // Não dá para olhar o nome: ele muda enquanto o usuário digita.
  const isEditing = draft ? residents.some((r) => r.id === draft.id) : false

  // Em caso de erro o hook de request já exibe o toast e a tela permanece como
  // está para nova tentativa. Devolve se o envio foi aceito, para o layout
  // decidir a navegação.
  const submit = async () => {
    const payload = buildResidentPayload(
      enrollId,
      payloadPhone,
      residents,
      unitFields
    )

    try {
      const saved = await putResidentEnroll(token, payload)
      toast.success(T.feedback.success)
      // O cadastro e os destinatários criados agora foram sem id; os ids que o
      // back gerou vêm no response e passam a valer para os próximos envios.
      if (saved?.id) setEnrollId(saved.id)
      const synced = applySavedIds(residents, saved?.residents)
      setResidents(synced)
      // O snapshot precisa ser o da lista já com os ids: é ela que será
      // comparada daqui em diante.
      setSavedSnapshot(residentsSnapshot(synced, addedPhone))
      return true
    } catch {
      return false
    }
  }

  const openNew = () => setDraft(createResident())

  const openEdit = (resident: Resident) => setDraft({ ...resident })

  const closeDraft = () => setDraft(null)

  const patchDraft = (patch: Partial<Resident>) =>
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev))

  const saveDraft = () => {
    if (!draft) return
    setResidents((prev) =>
      prev.some((r) => r.id === draft.id)
        ? prev.map((r) => (r.id === draft.id ? draft : r))
        : [...prev, draft]
    )
    setDraft(null)
  }

  const requestDelete = (resident: Resident) => setPendingDelete(resident)

  const cancelDelete = () => setPendingDelete(null)

  // Fecha o modal e inicia a saída do cartão; a remoção em si é o finishDelete.
  const confirmDelete = () => {
    if (!pendingDelete) return
    setRemovingId(pendingDelete.id)
    // O rascunho aberto pode ser justamente o excluído.
    setDraft((prev) => (prev?.id === pendingDelete.id ? null : prev))
    setPendingDelete(null)
  }

  // Chamado ao fim da animação do cartão que está sendo excluído.
  const finishDelete = () => {
    if (!removingId) return
    setResidents((prev) => prev.filter((r) => r.id !== removingId))
    setRemovingId(null)
  }

  return {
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
    loadingResidentEnroll,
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
  }
}
