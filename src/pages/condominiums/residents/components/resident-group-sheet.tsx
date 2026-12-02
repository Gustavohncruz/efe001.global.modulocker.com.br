import { useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconHistory, IconPhone, IconUsersGroup } from '@tabler/icons-react'
import {
  CardList,
  FieldCard,
  InfoBanner,
  SectionTitle,
  SideSheet,
  SkeletonCard
} from '@/components/common'
import { Button } from '@/components/form'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { fixNameCase, formatPhone } from '@/utils'
import type { ICondoResidentResponse } from '../../types'
import {
  useServicesResidentGroup,
  useServicesResidentGroupHistory
} from '../services'
import { GroupPersonCard } from './group-person-card'
import { ModalChangePhone } from './modal-change-phone'
import { ResidentHistory } from './resident-history'
import { RetryState } from './retry-state'

interface ResidentGroupSheetProps {
  open: boolean
  accountId: string
  condoId: string
  editPath: (id: string) => string
  onClose: () => void
  onChanged?: () => void
}

const ResidentGroupSheet: FC<ResidentGroupSheetProps> = ({
  open,
  accountId,
  condoId,
  editPath,
  onClose,
  onChanged
}) => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()
  const [phoneModal, setPhoneModal] = useState(false)

  const { groupData, getGroup, loadingGroup, groupError } =
    useServicesResidentGroup(
      open ? accountId : undefined,
      open ? condoId : undefined
    )

  const history = useServicesResidentGroupHistory(
    open ? accountId : undefined,
    open ? condoId : undefined
  )

  const handlePhoneChanged = () => {
    getGroup()
    history.reloadHistory()
    onChanged?.()
  }

  const residents: ICondoResidentResponse[] = groupData?.residents ?? []

  const content = () => {
    if (loadingGroup && !groupData) return <SkeletonCard mode="section" />

    if (groupError && !groupData)
      return (
        <RetryState
          message="Não foi possível carregar o grupo."
          onRetry={() => getGroup()}
        />
      )

    if (!groupData) return null

    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <SectionTitle
            title="Telefone"
            icon={<IconPhone size={20} />}
            action={
              groupData.canChangePhone ? (
                <Button
                  label="Trocar telefone"
                  variant="outline"
                  size="sm"
                  onClick={() => setPhoneModal(true)}
                />
              ) : undefined
            }
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldCard
              label="Telefone"
              value={formatPhone(groupData.phone ?? '') || '-'}
            />
            <FieldCard
              label="Condomínio"
              value={fixNameCase(groupData.condoName) || '-'}
            />
          </div>
          {!groupData.canChangePhone && groupData.phoneChangeBlockedReason && (
            <InfoBanner variant="info">
              {groupData.phoneChangeBlockedReason}
            </InfoBanner>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <SectionTitle
            title={`Pessoas (${residents.length})`}
            icon={<IconUsersGroup size={20} />}
          />
          <CardList<ICondoResidentResponse>
            data={residents}
            paginated={false}
            columns={2}
            emptyMessage="Nenhuma pessoa neste telefone."
            renderCard={(resident) => (
              <GroupPersonCard
                data={resident}
                onEdit={(id) =>
                  navigate(editPath(id), { state: { from: origin } })
                }
              />
            )}
          />
        </div>

        <div className="flex flex-col gap-3">
          <SectionTitle title="Histórico" icon={<IconHistory size={20} />} />
          <ResidentHistory
            entries={history.historyEntries}
            loading={history.loadingHistory}
            failed={history.historyFailed}
            hasMore={history.hasMoreHistory}
            showPerson
            onLoadMore={history.loadMoreHistory}
            onRetry={history.retryHistory}
          />
        </div>
      </div>
    )
  }

  return (
    <>
      <SideSheet
        open={open}
        title="Grupo do telefone"
        subtitle={
          groupData
            ? `${formatPhone(groupData.phone ?? '') || '-'} · ${fixNameCase(groupData.condoName)}`
            : undefined
        }
        icon={<IconUsersGroup size={22} />}
        size="lg"
        onClose={onClose}
      >
        {content()}
      </SideSheet>

      {groupData && (
        <ModalChangePhone
          open={phoneModal}
          accountId={accountId}
          condoId={condoId}
          condoCount={groupData.condoCount}
          onClose={() => setPhoneModal(false)}
          onChanged={handlePhoneChanged}
        />
      )}
    </>
  )
}

export { ResidentGroupSheet }
