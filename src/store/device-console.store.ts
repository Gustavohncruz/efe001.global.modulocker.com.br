import { create } from 'zustand'
import type { DeviceConsoleStore } from '@/pages/dashboard/types'

export const deviceConsoleStore = create<DeviceConsoleStore>((set, get) => ({
  serialNumber: '',
  selectedTags: [],
  openTag: null,
  cameraResetOpen: false,
  bind: (serialNumber) => {
    if (get().serialNumber === serialNumber) return
    set({
      serialNumber,
      selectedTags: [],
      openTag: null,
      cameraResetOpen: false
    })
  },
  toggleTag: (tag) =>
    set(({ selectedTags }) => ({
      selectedTags: selectedTags.includes(tag)
        ? selectedTags.filter((item) => item !== tag)
        : [...selectedTags, tag].sort((a, b) => a - b)
    })),
  setTags: (tags) =>
    set({ selectedTags: [...new Set(tags)].sort((a, b) => a - b) }),
  clearTags: () => set({ selectedTags: [] }),
  openBox: (tag) => set({ openTag: tag }),
  closeBox: () => set({ openTag: null }),
  setCameraResetOpen: (cameraResetOpen) => set({ cameraResetOpen })
}))

export const useDeviceConsoleStore = () => {
  const selection = {
    selectedTags: deviceConsoleStore((state) => state.selectedTags),
    toggleTag: deviceConsoleStore((state) => state.toggleTag),
    setTags: deviceConsoleStore((state) => state.setTags),
    clearTags: deviceConsoleStore((state) => state.clearTags)
  }

  const box = {
    openTag: deviceConsoleStore((state) => state.openTag),
    openBox: deviceConsoleStore((state) => state.openBox),
    closeBox: deviceConsoleStore((state) => state.closeBox)
  }

  const camera = {
    cameraResetOpen: deviceConsoleStore((state) => state.cameraResetOpen),
    setCameraResetOpen: deviceConsoleStore((state) => state.setCameraResetOpen)
  }

  const bind = deviceConsoleStore((state) => state.bind)

  return { selection, box, camera, bind }
}
