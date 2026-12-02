import { create } from 'zustand'
import type { StepStatus } from '@/components/wrappers-view'
import type { ComplementEntry, IComplementDetails } from '../../../types'

interface WizardStore {
  activeStep: number
  stepStatus: StepStatus[]
  setActiveStep: (step: number) => void
  setStepStatus: (index: number, status: StepStatus) => void
  resetWizard: () => void
}

interface ComplementsDataStore {
  complementTypes: ComplementEntry[]
  complementDetails: IComplementDetails[]
  setComplementTypes: (types: ComplementEntry[]) => void
  setComplementDetails: (
    data: IComplementDetails | IComplementDetails[]
  ) => void
  resetData: () => void
}

const wizardStore = create<WizardStore>((set) => ({
  activeStep: 0,
  stepStatus: [undefined, undefined],
  setActiveStep: (step) => set({ activeStep: step }),
  setStepStatus: (index, status) =>
    set((state) => ({
      stepStatus: state.stepStatus.map((s, i) =>
        i === index ? status : s
      ) as StepStatus[],
    })),
  resetWizard: () => set({ activeStep: 0, stepStatus: [undefined, undefined] }),
}))

const complementsDataStore = create<ComplementsDataStore>((set, get) => ({
  complementTypes: [],
  complementDetails: [],
  setComplementTypes: (types) => set({ complementTypes: types }),
  setComplementDetails: (data) => {
    if (Array.isArray(data)) {
      set({ complementDetails: data })
      return
    }

    const { complementDetails } = get()
    const next = [...complementDetails]
    const existingIndex = next.findIndex((d) => d.complement === data.complement)

    if (existingIndex !== -1) {
      next[existingIndex] = data
      set({ complementDetails: next })
      return
    }

    set({ complementDetails: [...next, data] })
  },
  resetData: () => set({ complementTypes: [], complementDetails: [] }),
}))

export const useComplementsStore = () => {
  const wizard = {
    activeStep: wizardStore((s) => s.activeStep),
    stepStatus: wizardStore((s) => s.stepStatus),
    setActiveStep: wizardStore((s) => s.setActiveStep),
    setStepStatus: wizardStore((s) => s.setStepStatus),
    resetWizard: wizardStore((s) => s.resetWizard),
  }

  const data = {
    complementTypes: complementsDataStore((s) => s.complementTypes),
    complementDetails: complementsDataStore((s) => s.complementDetails),
    setComplementTypes: complementsDataStore((s) => s.setComplementTypes),
    setComplementDetails: complementsDataStore((s) => s.setComplementDetails),
    resetData: complementsDataStore((s) => s.resetData),
  }

  return { wizard, data }
}
