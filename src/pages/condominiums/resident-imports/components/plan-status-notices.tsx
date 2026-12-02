import type { FC } from 'react'
import { IconAlertTriangle } from '@tabler/icons-react'
import { InfoBanner } from '@/components/common'
import { useTheme } from '@/theme'
import {
  RESIDENT_IMPORT_PLAN_STATUS,
  type IResidentImportPlan
} from '../../types'
import { structureVerdict } from '../helpers/structure-verdict'

interface PlanStatusNoticesProps {
  plan: IResidentImportPlan
}

const PlanStatusNotices: FC<PlanStatusNoticesProps> = ({ plan }) => {
  const { theme } = useTheme()

  const structureNote = structureVerdict(plan.structure)
  const required = plan.structure?.required ?? []
  const provided = plan.structure?.provided ?? []

  return (
    <>
      {plan.status === RESIDENT_IMPORT_PLAN_STATUS.Pending && (
        <InfoBanner>
          A planilha está na fila. A leitura começa assim que o leitor ficar
          livre.
        </InfoBanner>
      )}

      {plan.status === RESIDENT_IMPORT_PLAN_STATUS.Parsing && (
        <InfoBanner>Lendo a planilha. Isso leva alguns instantes.</InfoBanner>
      )}

      {plan.status === RESIDENT_IMPORT_PLAN_STATUS.Error && (
        <InfoBanner variant="error">
          {plan.errorMessage ??
            plan.report?.fatalError ??
            'Não foi possível ler esta planilha.'}
        </InfoBanner>
      )}

      {structureNote && (
        <InfoBanner variant="warning" Icon={<IconAlertTriangle size={18} />}>
          <div className="flex flex-col gap-1">
            <span>{structureNote}</span>
            {required.length > 0 && (
              <span className="text-xs" style={{ color: theme.text.opacity }}>
                {`O condomínio exige ${required.map((kind) => kind.name).join(' · ')}. A planilha trouxe ${provided.length ? provided.join(' · ') : 'nenhum nível'}.`}
              </span>
            )}
          </div>
        </InfoBanner>
      )}
    </>
  )
}

export { PlanStatusNotices }
