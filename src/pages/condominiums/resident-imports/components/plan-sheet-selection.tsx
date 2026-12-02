import { useState, type FC } from 'react'
import { IconTable } from '@tabler/icons-react'
import { InfoBanner, SectionTitle } from '@/components/common'
import { Checkbox } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'

interface PlanSheetSelectionProps {
  options: string[]
  saving: boolean
  onSubmit: (sheets: string[]) => void
}

const PlanSheetSelection: FC<PlanSheetSelectionProps> = ({
  options,
  saving,
  onSubmit
}) => {
  const [sheets, setSheets] = useState<string[]>([])

  const toggle = (sheet: string) =>
    setSheets((current) =>
      current.includes(sheet)
        ? current.filter((name) => name !== sheet)
        : [...current, sheet]
    )

  return (
    <div className="flex flex-col gap-3">
      <SectionTitle title="Abas da planilha" icon={<IconTable size={20} />} />

      <InfoBanner variant="warning">
        Esta planilha tem mais de uma aba com moradores. Escolha quais devem
        ser lidas.
      </InfoBanner>

      <FormWrapper
        initialValues={{}}
        onSubmit={() => onSubmit(sheets)}
        confirmLabel="Ler estas abas"
        confirmDisabled={!sheets.length || saving}
      >
        {options.map((sheet) => (
          <Checkbox
            key={sheet}
            label={sheet}
            checked={sheets.includes(sheet)}
            onCheck={() => toggle(sheet)}
          />
        ))}
      </FormWrapper>
    </div>
  )
}

export { PlanSheetSelection }
