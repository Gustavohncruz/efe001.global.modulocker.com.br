import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconCircleCheck, IconHistory, IconHome, IconPlus } from '@tabler/icons-react'
import { DataTable, EmptyState, RowOptions, SectionTitle, SkeletonCard } from '@/components/common'
import { Button, Input } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { IDeliveryCategoryFormValues, IDeliveryUnit } from '../../../types'
import { FormDeliveryCategory, historyColumns, unitsColumns } from '../components'
import { DEFAULT_REFERENCE_FIELDS, toReferenceFields } from '../model/reference-model'
import { categoriesPath, type CategoriesTab } from '../paths'
import {
  useServicesCategoryHistory,
  useServicesDeliveryCategories,
  useServicesDeliveryCategoriesActions
} from '../services'

const DeliveryCategoryPage = () => {
  const { condominiumId = '', categoryId } = useParams<{ condominiumId: string; categoryId?: string }>()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { theme } = useTheme()
  const origin = state as { from?: string; tab?: CategoriesTab } | null
  const backPath = categoriesPath(condominiumId)
  const [reason, setReason] = useState('')

  const { tree, levels, categoriesData, getCategories, loadingCategories } = useServicesDeliveryCategories(condominiumId)
  const { historyData, loadingHistory, getHistory } = useServicesCategoryHistory(condominiumId, categoryId)
  const { putCategories, changeUnitsState, savingCategories, changingUnits } = useServicesDeliveryCategoriesActions()

  const category = categoriesData?.categories.find((item) => item.id === categoryId)
  const nextCode = (categoriesData?.categories ?? []).reduce((max, item) => Math.max(max, item.code), 0) + 1
  const policies = (categoriesData?.policies ?? []).filter(
    (policy) => policy.state === 'active' || policy.id === category?.policyId
  )
  const registered = (categoriesData?.units ?? []).filter((unit) => unit.categoryId === categoryId)
  const unitById = new Map((categoriesData?.units ?? []).map((unit) => [unit.id, unit]))
  const codeById = new Map((categoriesData?.categories ?? []).map((item) => [item.id, item.code]))

  const goBack = () => navigate(backPath, { state: { from: origin?.from, tab: origin?.tab ?? 'units' } })

  const initialValues: IDeliveryCategoryFormValues = useMemo(
    () => ({
      name: category?.name ?? '',
      referenceKind: category?.referenceKind ?? 'ABERTA',
      referenceFields: (category?.referenceFields ?? DEFAULT_REFERENCE_FIELDS).map((field) => ({
        ...field,
        label: field.label ?? '',
        prefix: field.prefix ?? ''
      })),
      policyId: category?.policyId ?? '',
      lifeState: category?.state ?? 'active'
    }),
    [category]
  )

  const successorLabel = (unit: IDeliveryUnit) => {
    const successor = unit.successorId ? unitById.get(unit.successorId) : undefined
    return successor ? `C${codeById.get(successor.categoryId)} + ${successor.reference}` : null
  }

  const handleSubmit = (values: IDeliveryCategoryFormValues) =>
    toast
      .promise(
        putCategories(condominiumId, [
          {
            ...(category ? { id: category.id } : {}),
            name: values.name,
            referenceKind: values.referenceKind,
            referenceFields: toReferenceFields(values.referenceFields),
            state: values.lifeState,
            policyId: values.policyId || null,
            kindValueIds: category?.kindValueIds ?? [],
            serialNumbers: category?.serialNumbers ?? []
          }
        ]),
        {
          loading: 'Salvando...',
          success: category ? 'Categoria atualizada com sucesso!' : 'Categoria adicionada com sucesso!',
          error: (err) => (err instanceof Error && err.message) || 'Falha ao salvar a categoria.'
        }
      )
      .then(goBack)

  const handleReactivate = (unit: IDeliveryUnit) => {
    if (!reason.trim()) return void toast.error('Informe o motivo da reativação.')
    toast
      .promise(
        changeUnitsState(condominiumId, { kindValueIds: [unit.kindValueId as string], state: 'active', reason: reason.trim() }),
        {
          loading: 'Reativando...',
          success: 'Unidade reativada com sucesso!',
          error: (err) => (err instanceof Error && err.message) || 'Falha ao reativar a unidade.'
        }
      )
      .then(() => {
        setReason('')
        void getCategories()
        void getHistory()
      })
  }

  const header = childHeader(commonHeaders.condominiums.condominiums, {
    title: category ? `C${category.code} · ${category.name}` : `Nova Categoria (C${nextCode})`,
    goBack: backPath,
    extraCrumbs: ['Categorias Condomínio']
  })

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingCategories ? (
          <SkeletonCard mode="section" lineCount={6} />
        ) : categoryId && !category ? (
          <EmptyState message="Categoria não encontrada neste condomínio." />
        ) : (
          <div className="flex flex-col gap-6">
            <FormDeliveryCategory
              initialValues={initialValues}
              onSubmit={handleSubmit}
              onCancel={goBack}
              loading={savingCategories}
              isEdit={!!category}
              wasActive={category?.state === 'active'}
              policyOptions={[
                { value: '', label: 'Sem política' },
                ...policies.map((policy) => ({ value: policy.id, label: `P${policy.code} · ${policy.name}` }))
              ]}
              levels={levels}
              tree={tree}
              kindValueIds={category?.kindValueIds ?? []}
            />

            {category && (
              <>
                <div className="flex flex-col gap-3">
                  <SectionTitle
                    title="Unidades cadastradas"
                    icon={<IconHome size={20} />}
                    action={
                      category.state === 'active' ? (
                        <Button
                          label="Cadastrar unidades"
                          variant="outline"
                          icon={<IconPlus size={16} />}
                          onClick={() => navigate(`${backPath}/category/${category.id}/units/new`, { state: origin })}
                        />
                      ) : undefined
                    }
                  />
                  {registered.some((unit) => unit.state === 'inactive') && (
                    <Input
                      name="reactivateReason"
                      label="Motivo da reativação"
                      placeholder="Ex.: obra concluída"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                    />
                  )}
                  <DataTable<IDeliveryUnit>
                    columns={unitsColumns(theme, successorLabel)}
                    data={registered}
                    getRowKey={(unit) => unit.id}
                    minWidth={1000}
                    emptyMessage="Nenhuma unidade com cadastro prévio, inativação ou sucessão."
                    renderRowAction={(unit) =>
                      unit.state === 'inactive' && unit.kindValueId && !unit.successorId && category.state === 'active' && !changingUnits ? (
                        <RowOptions
                          items={[{ Icon: <IconCircleCheck size={14} />, label: 'Reativar', fn: () => handleReactivate(unit) }]}
                        />
                      ) : null
                    }
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <SectionTitle title="Histórico" icon={<IconHistory size={20} />} />
                  <DataTable
                    columns={historyColumns()}
                    data={historyData}
                    loading={loadingHistory}
                    getRowKey={(entry, index) => `${entry.at}-${index}`}
                    minWidth={840}
                    emptyMessage="Sem alterações registradas."
                  />
                </div>
              </>
            )}
          </div>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default DeliveryCategoryPage
