import { useParams } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { LockerManager } from '../components/locker-manager'
import type { IModulesResponse } from '../../types'
import { deconverter } from '@/helpers/crypto'
import { useMemo } from 'react'
import { childHeader, commonHeaders } from '@/helpers/headers'

const modulesEditHeader = childHeader(commonHeaders.template.modules, {
  title: 'Editar Módulo'
})

const TemplateModulesEdit = () => {
  const { data } = useParams<{ data: string }>()

  const module = useMemo(() => JSON.parse(deconverter(data || '')), [data]) as
    | IModulesResponse
    | undefined

  return (
    <ContentWrapper contentHeader={modulesEditHeader}>
      <PageContent>
        <div className="flex justify-center w-full lg:w-5/6 self-center">
          <LockerManager module={module} />
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default TemplateModulesEdit
