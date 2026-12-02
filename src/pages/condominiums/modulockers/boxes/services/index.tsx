import { usePutDeviceBoxes } from '@/services/condominiums'

export const useBoxesSettings = () => {
  const { mutate: putDeviceBoxes, isLoading: loadingBoxes } = usePutDeviceBoxes()

  return { putDeviceBoxes, loadingBoxes }
}
