import { useState, type FC, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import {
  EmptyState,
  IconTextButton,
  RefreshButton,
  SectionTitle,
  SkeletonCard
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { useLoginStore } from '@/store'
import { useTheme } from '@/theme'
import { fixNameCase } from '@/utils'
import { useLegacyTransactionDetailsService } from '../services'
import {
  LegacyTransactionActionDialogs,
  TransactionHistory
} from '../components'
import {
  availableLegacyActions,
  type LegacyTransactionAction
} from '../helpers'
import { LastRenewal, TransactionData, TransactionHeader } from './components'

const LIST_PATH = '/legacy/transactions'

const Surface: FC<{ children: ReactNode }> = ({ children }) => {
  const { theme } = useTheme()

  return (
    <div
      className="rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      {children}
    </div>
  )
}

const LegacyTransactionDetailsPage = () => {
  const { transactionId } = useParams<{ transactionId: string }>()
  const goBack = useOriginPath(LIST_PATH)
  const isCondoManager = useLoginStore().currentAccount?.type === 'condomanager'

  const [confirmAction, setConfirmAction] =
    useState<LegacyTransactionAction | null>(null)

  const {
    transactionData: data,
    getTransaction,
    loadingTransaction,
    refreshingTransaction
  } = useLegacyTransactionDetailsService(transactionId)

  const controls =
    data && !data.finished && !isCondoManager
      ? availableLegacyActions(data.actions)
      : []

  const header = childHeader(commonHeaders.legacy.transactions, {
    title:
      data?.condoDescription && data?.mlDescription
        ? `${fixNameCase(data.condoDescription)} - ${fixNameCase(data.mlDescription)}`
        : 'Detalhes da Encomenda',
    goBack,
    extraCrumbs: ['Detalhes']
  })

  const refreshButton = (
    <RefreshButton
      onClick={() => getTransaction()}
      loading={loadingTransaction || refreshingTransaction}
    />
  )

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingTransaction ? (
          <div className="flex flex-col gap-6">
            <SkeletonCard mode="card" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <SkeletonCard mode="section" lineCount={6} actionCount={0} />
              <SkeletonCard mode="section" lineCount={4} actionCount={0} />
            </div>
          </div>
        ) : !data ? (
          <EmptyState message="Encomenda não encontrada" />
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <TransactionHeader data={data} />
              <div className="flex justify-end">{refreshButton}</div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col gap-6">
                {controls.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <SectionTitle title="Controles" />
                    <div className="flex flex-wrap gap-2">
                      {controls.map(({ action, label, Icon }) => (
                        <IconTextButton
                          key={action}
                          icon={<Icon size={18} />}
                          label={label}
                          color={action === 'cancel' ? 'error' : 'primary'}
                          onClick={() => setConfirmAction(action)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <SectionTitle title="Histórico da Encomenda" />
                  <Surface>
                    <TransactionHistory steps={data.steps ?? []} />
                  </Surface>
                </div>
              </div>

              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <SectionTitle title="Dados da Encomenda" />
                  <TransactionData data={data} />
                </div>

                {data.lastRenewal && (
                  <div className="flex flex-col gap-3">
                    <SectionTitle title="Última Renovação" />
                    <LastRenewal renewal={data.lastRenewal} />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </PageContent>

      {data && (
        <LegacyTransactionActionDialogs
          data={data}
          action={confirmAction}
          onClose={() => setConfirmAction(null)}
          onDone={() => getTransaction()}
        />
      )}
    </ContentWrapper>
  )
}

export default LegacyTransactionDetailsPage
