import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconBan,
  IconBrandWhatsapp,
  IconRefresh,
  IconSend,
  IconTrash,
  IconUserPlus
} from '@tabler/icons-react'
import { EmptyState, Modal, SkeletonCard } from '@/components/common'
import { Button } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters, useOriginPath } from '@/hooks/useOriginPath'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { formatPhone } from '@/utils'
import {
  PLAN_ROW_DECISION,
  RESIDENT_IMPORT_PLAN_STATUS,
  type IImportInvite,
  type IPlanBucket,
  type IPlanRow,
  type PlanRowDecision
} from '../../types'
import {
  PlanOutcome,
  PlanReview,
  PlanRowForm,
  PlanSendBar,
  PlanSheetSelection,
  PlanStatusNotices,
  PlanToolbar
} from '../components'
import { IMPORTS_BASE_PATH } from '../constants'
import { confirmWhatsappRows } from '../helpers/confirm-whatsapp'
import { invitePending } from '../helpers/invite-expiry'
import { planCounts, planEnrollsDirectly, plural } from '../helpers/plan-rows'
import { useServicesResidentImportPlan } from '../services'

const ROWS_LOCKED_MESSAGE = 'Salve o agrupamento antes de mexer nas linhas'

const ResidentImportPlan = () => {
  const { condominiumId = '', planId = '' } = useParams<{
    condominiumId: string
    planId: string
  }>()
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()
  const { isMobile } = useTheme()

  const {
    plan,
    planNotFound,
    planFailed,
    unitKinds,
    getPlan,
    loadingPlan,
    refreshingPlan,
    nextPlanRefreshAt,
    postSheets,
    savingSheets,
    patchRow,
    savingRow,
    putConformance,
    savingConformance,
    approvePlan,
    approving,
    discardPlan,
    discarding,
    cancelPlan,
    canceling,
    downloadFile,
    downloading,
    renewInvite
  } = useServicesResidentImportPlan(planId)

  const [editing, setEditing] = useState<IPlanRow | null>(null)
  const [dirtyKinds, setDirtyKinds] = useState<Record<string, boolean>>({})
  const [groupsOpen, setGroupsOpen] = useState<boolean | null>(null)
  const [confirmSend, setConfirmSend] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [whatsappRow, setWhatsappRow] = useState<IPlanRow | null>(null)
  const [whatsappRows, setWhatsappRows] = useState<IPlanRow[] | null>(null)
  const [confirmingWhatsapp, setConfirmingWhatsapp] = useState(false)

  const listPath = useOriginPath(`${IMPORTS_BASE_PATH}/${condominiumId}`)

  const kindNames = useMemo(
    () => unitKinds.map((kind) => kind.value),
    [unitKinds]
  )

  const rows = useMemo(() => plan?.rows ?? [], [plan])
  const counts = useMemo(() => planCounts(rows), [rows])

  const looseCount = useMemo(
    () =>
      (plan?.conformance ?? []).reduce(
        (total, kind) => total + (kind.loose?.length ?? 0),
        0
      ),
    [plan]
  )

  const handleDirtyChange = useCallback(
    (kindId: string, dirty: boolean) =>
      setDirtyKinds((current) =>
        current[kindId] === dirty ? current : { ...current, [kindId]: dirty }
      ),
    []
  )

  const conformanceDirty = Object.values(dirtyKinds).some(Boolean)

  const header: ContentHeader = childHeader(
    commonHeaders.condominiums.residentImports,
    {
      title: plan?.condo?.name ?? plan?.filename ?? 'Planilha',
      goBack: listPath,
      extraCrumbs: ['Planilha']
    }
  )

  if (loadingPlan && !plan) {
    return (
      <ContentWrapper contentHeader={header}>
        <PageContent>
          <SkeletonCard />
        </PageContent>
      </ContentWrapper>
    )
  }

  if (!plan) {
    return (
      <ContentWrapper contentHeader={header}>
        <PageContent>
          {planFailed && !planNotFound ? (
            <div className="flex flex-col items-center gap-3">
              <EmptyState
                className="w-full"
                message="Não foi possível carregar a planilha"
              />
              <Button
                label="Tentar de novo"
                variant="outline"
                icon={<IconRefresh size={16} />}
                disabled={refreshingPlan}
                onClick={() => void getPlan()}
              />
            </div>
          ) : (
            <EmptyState message="Planilha não encontrada" />
          )}
        </PageContent>
      </ContentWrapper>
    )
  }

  const inReview = plan.status === RESIDENT_IMPORT_PLAN_STATUS.Review
  const approved = plan.status === RESIDENT_IMPORT_PLAN_STATUS.Approved
  const canceled = plan.status === RESIDENT_IMPORT_PLAN_STATUS.Canceled
  const discardable =
    !approved &&
    !canceled &&
    plan.status !== RESIDENT_IMPORT_PLAN_STATUS.Discarded
  const pendingInvites = approved
    ? (plan.invites ?? []).filter(invitePending).length
    : 0
  const cancelable = pendingInvites > 0
  const condoName = plan.condo?.name ?? 'condomínio'
  const direct = planEnrollsDirectly(plan)
  const sendLabel = direct
    ? `Cadastrar ${plural(counts.invite, 'pessoa', 'pessoas')}`
    : `Enviar ${plural(counts.invitePhones, 'convite', 'convites')}`

  const sendBlockedReason = conformanceDirty
    ? direct
      ? 'Salve o agrupamento antes de cadastrar.'
      : 'Salve o agrupamento antes de enviar os convites.'
    : looseCount
      ? `Coloque ${plural(looseCount, 'valor sem grupo', 'valores sem grupo')} num grupo antes de enviar.`
      : !counts.invitePhones
        ? direct
          ? 'Nenhuma linha nova para cadastrar.'
          : 'Nenhuma linha nova para convidar.'
        : undefined
  const sendDisabled = approving || Boolean(sendBlockedReason)

  const rowsLocked = () => {
    if (!conformanceDirty) return false

    toast.error(ROWS_LOCKED_MESSAGE)
    return true
  }

  const handleEdit = (row: IPlanRow) => {
    if (rowsLocked()) return

    setEditing(row)
  }

  const handleDecide = (row: IPlanRow, decision: PlanRowDecision) => {
    if (rowsLocked()) return

    void toast
      .promise(
        patchRow(planId, row.id, { decision }).then(() => getPlan()),
        {
          loading: 'Salvando...',
          success:
            decision === PLAN_ROW_DECISION.Drop
              ? `Linha ${row.rowIndex} deixada de fora.`
              : `Linha ${row.rowIndex} de volta à importação.`,
          error: 'Falha ao salvar a linha.'
        }
      )
      .catch(() => undefined)
  }

  const handleConfirmWhatsapp = (row: IPlanRow) => {
    if (rowsLocked()) return

    setWhatsappRow(row)
  }

  const handleConfirmWhatsappAll = (pending: IPlanRow[]) => {
    if (confirmingWhatsapp || rowsLocked()) return

    setWhatsappRows(pending)
  }

  const confirmWhatsapp = async () => {
    if (!whatsappRow) return

    await toast
      .promise(
        patchRow(planId, whatsappRow.id, { phoneWhatsappConfirmed: true }).then(
          () => getPlan()
        ),
        {
          loading: 'Confirmando o WhatsApp...',
          success: `WhatsApp da linha ${whatsappRow.rowIndex} confirmado.`,
          error: 'Falha ao confirmar o WhatsApp.'
        }
      )
      .catch(() => undefined)

    setWhatsappRow(null)
  }

  const confirmWhatsappAll = async () => {
    if (!whatsappRows?.length) return

    const total = whatsappRows.length
    const progress = (done: number) =>
      `Confirmando o WhatsApp... ${done} de ${total}`
    const toastId = toast.loading(progress(0))

    setConfirmingWhatsapp(true)

    try {
      const { confirmed, failed } = await confirmWhatsappRows(
        whatsappRows,
        (rowId, data) => patchRow(planId, rowId, data),
        (done) => toast.loading(progress(done), { id: toastId })
      )
      const summary = plural(confirmed, 'confirmada', 'confirmadas')

      if (failed) {
        toast.error(`${summary}, ${failed} com falha.`, { id: toastId })
      } else {
        toast.success(`${summary}.`, { id: toastId })
      }
    } finally {
      setConfirmingWhatsapp(false)
      setWhatsappRows(null)
      await getPlan()
    }
  }

  const handleSaveRow = async (patch: {
    name: string
    phone: string
    location: Record<string, string>
  }) => {
    if (!editing || rowsLocked()) return

    await toast
      .promise(
        patchRow(planId, editing.id, patch).then(() => getPlan()),
        {
          loading: 'Salvando a linha...',
          success: `Linha ${editing.rowIndex} corrigida.`,
          error: 'Falha ao salvar a linha.'
        }
      )
      .then(() => setEditing(null))
      .catch(() => undefined)
  }

  const handleSaveConformance =
    (kindId: string) => async (buckets: IPlanBucket[], loose: string[]) => {
      await toast.promise(
        putConformance(planId, kindId, { buckets, loose }).then(() =>
          getPlan()
        ),
        {
          loading: 'Salvando o agrupamento...',
          success: 'Agrupamento salvo.',
          error: 'Falha ao salvar o agrupamento.'
        }
      )
    }

  const handleApprove = async () => {
    const sent = await toast
      .promise(approvePlan(planId), {
        loading: direct
          ? 'Criando o lote de cadastro...'
          : 'Enviando os convites...',
        success: (result) => {
          if (result?.importId)
            return `Lote criado: ${plural(result.persons, 'pessoa será cadastrada', 'pessoas serão cadastradas')}.`

          return result
            ? `${plural(result.invites, 'convite enviado', 'convites enviados')} para ${plural(result.persons, 'pessoa', 'pessoas')}.`
            : 'Convites enviados.'
        },
        error: direct
          ? 'Falha ao aprovar a importação.'
          : 'Falha ao enviar os convites.'
      })
      .catch(() => undefined)

    setConfirmSend(false)

    if (sent?.importId) {
      navigate(
        `${IMPORTS_BASE_PATH}/${condominiumId}/detail/${sent.importId}`,
        {
          state: { from: origin }
        }
      )
      return
    }

    if (sent) await getPlan()
  }

  const handleDiscard = () => {
    void toast
      .promise(discardPlan(planId), {
        loading: 'Rejeitando a importação...',
        success: 'Importação rejeitada.',
        error: 'Falha ao rejeitar a importação.'
      })
      .then(() => navigate(listPath))
      .catch(() => setConfirmDiscard(false))
  }

  const handleCancel = async () => {
    const result = await toast
      .promise(cancelPlan(planId), {
        loading: 'Cancelando a importação...',
        success: (data) =>
          data
            ? `Importação cancelada. ${data.expired === 1 ? '1 convite deixou' : `${data.expired} convites deixaram`} de valer.`
            : 'Importação cancelada.',
        error: 'Falha ao cancelar a importação.'
      })
      .catch(() => undefined)

    setConfirmCancel(false)
    if (result) await getPlan()
  }

  const handleRenew = (invite: IImportInvite) => {
    void toast
      .promise(
        renewInvite(invite.id).then(() => getPlan()),
        {
          loading: 'Renovando o acesso...',
          success: 'Acesso renovado. O link volta a valer.',
          error: 'Falha ao renovar o acesso.'
        }
      )
      .catch(() => undefined)
  }

  const handleSheets = (sheets: string[]) => {
    void toast
      .promise(
        postSheets(planId, sheets).then(() => getPlan()),
        {
          loading: 'Enviando as abas...',
          success: 'A leitura das abas começou.',
          error: 'Falha ao escolher as abas.'
        }
      )
      .catch(() => undefined)
  }

  const openBatch = () =>
    navigate(
      `${IMPORTS_BASE_PATH}/${condominiumId}/detail/${plan.residentImportId}`,
      { state: { from: origin } }
    )

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div
          className={`flex flex-col gap-6 ${inReview && isMobile ? 'pb-32' : ''}`}
        >
          <PlanToolbar
            plan={plan}
            sendLabel={sendLabel}
            showSend={inReview && !isMobile}
            sendDisabled={sendDisabled}
            sendBlockedReason={sendBlockedReason}
            refreshing={refreshingPlan}
            nextRefreshAt={nextPlanRefreshAt}
            downloading={downloading}
            discardable={discardable}
            discarding={discarding}
            cancelable={cancelable}
            onRefresh={() => void getPlan()}
            onSend={() => setConfirmSend(true)}
            onDownload={() => void downloadFile(plan).catch(() => undefined)}
            onDiscard={() => setConfirmDiscard(true)}
            onCancel={() => setConfirmCancel(true)}
          />

          <PlanStatusNotices plan={plan} />

          {(approved || canceled) && (
            <PlanOutcome
              plan={plan}
              kindNames={kindNames}
              condominiumId={condominiumId}
              onOpenBatch={openBatch}
              onRenew={handleRenew}
            />
          )}

          {plan.status === RESIDENT_IMPORT_PLAN_STATUS.SheetSelection && (
            <PlanSheetSelection
              options={plan.sheetOptions ?? []}
              saving={savingSheets}
              onSubmit={handleSheets}
            />
          )}

          {inReview && (
            <PlanReview
              plan={plan}
              counts={counts}
              looseCount={looseCount}
              kindNames={kindNames}
              groupsOpen={groupsOpen ?? looseCount > 0}
              onToggleGroups={setGroupsOpen}
              savingConformance={savingConformance}
              onSaveConformance={handleSaveConformance}
              onDirtyChange={handleDirtyChange}
              onEdit={handleEdit}
              onDecide={handleDecide}
              onConfirmWhatsapp={handleConfirmWhatsapp}
              onConfirmWhatsappAll={handleConfirmWhatsappAll}
            />
          )}
        </div>

        {inReview && isMobile && (
          <PlanSendBar
            label={sendLabel}
            disabled={sendDisabled}
            blockedReason={sendBlockedReason}
            onSend={() => setConfirmSend(true)}
          />
        )}

        <PlanRowForm
          row={editing}
          kindNames={kindNames}
          saving={savingRow}
          onClose={() => setEditing(null)}
          onSave={handleSaveRow}
        />

        <Modal
          open={Boolean(whatsappRow)}
          title="Confirmar WhatsApp"
          text={`Confirma que ${formatPhone(whatsappRow?.phone ?? '')} recebe WhatsApp?`}
          Icon={<IconBrandWhatsapp size={22} />}
          confirmText="Confirmar"
          closeText="Cancelar"
          loading={savingRow}
          onClose={() => setWhatsappRow(null)}
          onConfirm={() => void confirmWhatsapp()}
        />

        <Modal
          open={Boolean(whatsappRows)}
          title="Confirmar WhatsApp"
          text={
            whatsappRows?.length === 1
              ? 'Confirma que o telefone recebe WhatsApp?'
              : `Confirma que os ${whatsappRows?.length ?? 0} telefones recebem WhatsApp?`
          }
          Icon={<IconBrandWhatsapp size={22} />}
          confirmText="Confirmar"
          closeText="Cancelar"
          loading={confirmingWhatsapp}
          onClose={() => setWhatsappRows(null)}
          onConfirm={() => void confirmWhatsappAll()}
        />

        <Modal
          open={confirmSend}
          title={direct ? 'Cadastrar moradores' : 'Enviar convites'}
          text={
            direct
              ? `${plural(counts.invite, 'pessoa será cadastrada', 'pessoas serão cadastradas')} direto no ${condoName}, sem convite. Já cadastrados (${counts.existing}) e com convite pendente (${counts.invited}) ficam de fora.`
              : `Serão enviados ${plural(counts.invitePhones, 'convite', 'convites')} por WhatsApp para ${plural(counts.invite, 'pessoa', 'pessoas')} do ${condoName}. Já cadastrados (${counts.existing}) e com convite pendente (${counts.invited}) não recebem nada.`
          }
          Icon={direct ? <IconUserPlus size={22} /> : <IconSend size={22} />}
          confirmText={sendLabel}
          closeText="Cancelar"
          loading={approving}
          onClose={() => setConfirmSend(false)}
          onConfirm={() => void handleApprove()}
        />

        <Modal
          open={confirmDiscard}
          title="Rejeitar a importação"
          text={`A conferência feita até aqui se perde e ${direct ? 'ninguém é cadastrado' : 'nenhum convite é enviado'}. Para importar de novo, será preciso enviar a planilha outra vez.`}
          Icon={<IconTrash size={22} />}
          confirmText="Rejeitar"
          closeText="Cancelar"
          loading={discarding}
          onClose={() => setConfirmDiscard(false)}
          onConfirm={handleDiscard}
        />

        <Modal
          open={confirmCancel}
          title="Cancelar a importação"
          text={`${pendingInvites === 1 ? 'O convite ainda não usado deixa' : `Os ${pendingInvites} convites ainda não usados deixam`} de valer. As pessoas que já aceitaram continuam cadastradas.`}
          Icon={<IconBan size={22} />}
          confirmText="Cancelar importação"
          closeText="Voltar"
          loading={canceling}
          onClose={() => setConfirmCancel(false)}
          onConfirm={() => void handleCancel()}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default ResidentImportPlan
