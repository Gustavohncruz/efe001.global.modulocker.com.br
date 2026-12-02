import {
  useDeletePages,
  useGetPages,
  usePostPages,
  usePutPages,
} from '@/services/profiles'
import type { Pagination } from '@/types/common'
import { useMemo } from 'react'

export const useGetPagesService = (params?: Pagination) => {
  const {
    data: pagesData,
    mutate: getPages,
    isLoading,
    isValidating,
  } = useGetPages(params)

  return {
    pagesData,
    getPages,
    pagesLoading: isLoading,
    refreshingPages: isValidating,
  }
}

export const useServicesPages = (action: 'POST' | 'PUT' | 'DELETE') => {
  const { mutate: postPages, isLoading: postLoading } = usePostPages()

  const { mutate: putPages, isLoading: putLoading } = usePutPages()

  const { mutate: deletePages, isLoading: deleteLoading } = useDeletePages()

  const isLoading = postLoading || putLoading || deleteLoading

  const savePages = useMemo(() => {
    if (action === 'POST') return postPages
    return putPages
  }, [action, postPages, putPages])

  return {
    savePages,
    isLoading,
    deletePages,
  }
}
