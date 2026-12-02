import { useState } from 'react'
import { IconServerCog } from '@tabler/icons-react'
import {
  DraftSettingsFormSkeleton,
  EmptyState,
  HorizontalScrollHint,
  Segmented
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { commonHeaders } from '@/helpers/headers'
import { ServiceSettingsSectionForm } from './components'
import { useServicesGetServiceSettings } from './services'
import { useTheme } from '@/theme/theme-wrapper'

const ServiceSettingsPage = () => {
  const [chosen, setChosen] = useState<string>()
  const [chosenSection, setChosenSection] = useState<string>()

  const { isMobile } = useTheme()

  const {
    services,
    service,
    loadingServices,
    sections,
    getServiceSettings,
    loadingServiceSettings
  } = useServicesGetServiceSettings(chosen)

  const loading = loadingServices || loadingServiceSettings
  const activeSection = sections.some(({ key }) => key === chosenSection)
    ? chosenSection
    : sections[0]?.key

  return (
    <ContentWrapper contentHeader={commonHeaders.environment.serviceSettings}>
      <PageContent>
        <div className="flex flex-col gap-6">
          {service && services.length > 1 && (
            <HorizontalScrollHint className="whitespace-nowrap">
              <Segmented<string>
                value={service}
                options={services.map((name) => ({ value: name, label: name }))}
                onChange={setChosen}
              />
            </HorizontalScrollHint>
          )}

          {loading ? (
            <DraftSettingsFormSkeleton />
          ) : !services.length ? (
            <EmptyState
              icon={<IconServerCog size={32} />}
              message="Nenhum serviço expõe parâmetros ainda."
            />
          ) : (
            service && (
              <>
                {activeSection && sections.length > 1 && (
                  <div>
                    <Segmented<string>
                      variant={isMobile ? 'pills' : 'track'}
                      value={activeSection}
                      options={sections.map(({ key, label }) => ({
                        value: key,
                        label
                      }))}
                      onChange={setChosenSection}
                    />
                  </div>
                )}
                {sections.map((section) => (
                  <div
                    key={`${service}-${section.key}-${section.revision}`}
                    className={
                      section.key === activeSection ? undefined : 'hidden'
                    }
                  >
                    <ServiceSettingsSectionForm
                      service={service}
                      section={section}
                      onSaved={() => getServiceSettings()}
                    />
                  </div>
                ))}
              </>
            )
          )}
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default ServiceSettingsPage
