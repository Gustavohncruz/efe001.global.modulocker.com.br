import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { deconverter } from '@/helpers/crypto'
import type { ISetsResponse } from '../../types'
import { SetManager } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'

const setEditHeader = childHeader(commonHeaders.template.set, {
  title: 'Editar Set',
  goBack: '/template/set',
  crumb: 'Set'
})

const TemplateSetEdit = () => {
  const { data } = useParams<{ data: string }>()

  const setData = useMemo(() => JSON.parse(deconverter(data || '')), [data]) as
    | ISetsResponse
    | undefined
  return (
    <ContentWrapper contentHeader={setEditHeader}>
      <PageContent>
        <div className="flex justify-center w-full self-center">
          <SetManager setData={setData} />
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default TemplateSetEdit
