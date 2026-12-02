import { useGet, useMutate } from "@/hooks/useHttpRequest"

export const useGetModules = () => {
  const { data, ...rest } = useGet(
    { url: '/mltemplate/module' },
    undefined
  )
  return { data, ...rest }
}

export const usePostModule = () => {
  const { mutate, ...rest } = useMutate('/mltemplate/module', 'POST')
  return { postModule: (data: unknown) => mutate({ data }), ...rest }
}

export const usePutModule = () => {
  const { mutate, ...rest } = useMutate('/mltemplate/module', 'PUT')
  return { putModule: (data: unknown) => mutate({ data }), ...rest }
}

export const useDelModule = () => {
  const { mutate, ...rest } = useMutate('/mltemplate/module/', 'DELETE')
  return { delModule: (id: string) => mutate({ url: `/mltemplate/module/${id}` }), ...rest }
}