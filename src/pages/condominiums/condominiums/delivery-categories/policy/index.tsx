import { useMemo } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { EmptyState, SkeletonCard } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { defaultPolicyRules } from '@/pages/condominiums/helpers'
import type { ICondoPolicyFormValues } from '../../../types'
import { FormCondoPolicy } from '../components'
import { categoriesPath, type CategoriesTab } from '../paths'
import { useServicesCondoPolicies } from '../services'

const CondoPolicyPage = () => {
  const { condominiumId = '', policyId } = useParams<{ condominiumId: string; policyId?: string }>()
  const { state } = useLocation()
  const navigate = useNavigate()
  const origin = state as { from?: string; tab?: CategoriesTab } | null
  const backPath = categoriesPath(condominiumId)

  const { policiesData, loadingPolicies, createPolicy, updatePolicy, savingPolicy } = useServicesCondoPolicies(condominiumId)
  const policy = policiesData.find((item) => item.id === policyId)
  const nextCode = policiesData.reduce((max, item) => Math.max(max, item.code), 0) + 1

  const goBack = () => navigate(backPath, { state: { from: origin?.from, tab: origin?.tab ?? 'policies' } })

  const initialValues: ICondoPolicyFormValues = useMemo(
    () => ({
      name: policy?.name ?? '',
      lifeState: policy?.state ?? 'active',
      rules: policy?.rules ?? defaultPolicyRules()
    }),
    [policy]
  )

  const handleSubmit = (values: ICondoPolicyFormValues) =>
    toast
      .promise(
        policy
          ? updatePolicy(condominiumId, policy.id, { name: values.name, state: values.lifeState, rules: values.rules })
          : createPolicy(condominiumId, { name: values.name, rules: values.rules }),
        {
          loading: 'Salvando...',
          success: policy ? 'Política atualizada com sucesso!' : 'Política adicionada com sucesso!',
          error: (err) => (err instanceof Error && err.message) || 'Falha ao salvar a política.'
        }
      )
      .then(goBack)

  const header = childHeader(commonHeaders.condominiums.condominiums, {
    title: policy ? `P${policy.code} · ${policy.name}` : `Nova Política (P${nextCode})`,
    goBack: backPath,
    extraCrumbs: ['Categorias Condomínio']
  })

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingPolicies ? (
          <SkeletonCard mode="section" lineCount={6} />
        ) : policyId && !policy ? (
          <EmptyState message="Política não encontrada neste condomínio." />
        ) : (
          <FormCondoPolicy
            initialValues={initialValues}
            onSubmit={handleSubmit}
            onCancel={goBack}
            loading={savingPolicy}
            isEdit={!!policy}
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default CondoPolicyPage
