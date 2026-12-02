import { useMemo } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { EmptyState, SkeletonCard } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import type { BoardNode } from '@/pages/condominiums/helpers'
import type { IPreRegisterUnitsFormValues } from '../../../types'
import { FormPreRegisterUnits } from '../components'
import { parseUnits } from '../model/reference-model'
import { ownerOf, toDrafts } from '../model/category-model'
import { categoriesPath, type CategoriesTab } from '../paths'
import { useServicesDeliveryCategories, useServicesDeliveryCategoriesActions } from '../services'

const pathOf = (node: BoardNode) => {
  const parts: string[] = []
  for (let p: BoardNode | undefined = node; p?.parent; p = p.parent) parts.unshift(p.value)
  return parts.join(' › ')
}

const PreRegisterUnitsPage = () => {
  const { condominiumId = '', categoryId = '' } = useParams<{ condominiumId: string; categoryId: string }>()
  const { state } = useLocation()
  const navigate = useNavigate()
  const origin = state as { from?: string; tab?: CategoriesTab } | null
  const categoryPath = `${categoriesPath(condominiumId)}/category/${categoryId}`

  const { tree, levels, categoriesData, loadingCategories } = useServicesDeliveryCategories(condominiumId)
  const { preRegisterUnits, preRegistering } = useServicesDeliveryCategoriesActions()

  const category = categoriesData?.categories.find((item) => item.id === categoryId)
  const fields = useMemo(() => category?.referenceFields ?? [], [category])
  const drafts = useMemo(() => toDrafts(categoriesData?.categories ?? []), [categoriesData])

  const parents = useMemo(() => {
    if (!category) return []
    const depth = levels.length - fields.length
    return [...tree.byId.values()].filter((node) => {
      if (node.depth !== depth) return false
      const owner = ownerOf(node, drafts)
      return owner === category.id || owner === null
    })
  }, [tree, drafts, category, levels, fields.length])

  const goBack = () => navigate(categoryPath, { state: origin })

  const handleSubmit = (values: IPreRegisterUnitsFormValues) => {
    const parsed = parseUnits(values.text, fields, levels)
    const invalid = parsed.find((item) => item.error)
    if (invalid) return void toast.error(`${invalid.line}: ${invalid.error}`)

    toast
      .promise(
        preRegisterUnits(condominiumId, {
          categoryId,
          parentKindValueId: values.parentId,
          units: parsed.map((item) => ({ values: item.values })),
          state: values.unitState,
          reason: values.reason.trim()
        }),
        {
          loading: 'Cadastrando...',
          success: `${parsed.length} unidade(s) cadastrada(s) com sucesso!`,
          error: (err) => (err instanceof Error && err.message) || 'Falha ao cadastrar as unidades.'
        }
      )
      .then(goBack)
  }

  const header = childHeader(commonHeaders.condominiums.condominiums, {
    title: category ? `Cadastrar Unidades em C${category.code}` : 'Cadastrar Unidades',
    goBack: categoryPath,
    extraCrumbs: ['Categorias Condomínio', category ? `C${category.code}` : 'Categoria']
  })

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingCategories ? (
          <SkeletonCard mode="section" lineCount={4} />
        ) : !category ? (
          <EmptyState message="Categoria não encontrada neste condomínio." />
        ) : (
          <FormPreRegisterUnits
            initialValues={{ parentId: '', text: '', unitState: 'active', reason: '' }}
            onSubmit={handleSubmit}
            onCancel={goBack}
            loading={preRegistering}
            parentLevel={levels[levels.length - fields.length - 1] ?? 'navegação'}
            parentOptions={parents.map((node) => ({ value: node.id, label: pathOf(node) }))}
            fields={fields}
            levels={levels}
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default PreRegisterUnitsPage
