import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { Button } from '@/components/form'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import type { IUnitDistributionItem } from '../../types'
import {
  linkNode,
  pathLabel,
  sameLinks,
  uncoveredGroups,
  unitsLabel
} from '@/pages/condominiums/helpers'
import { DistributionBoard } from './board/distribution-board'
import {
  useServicesSaveUnitDistribution,
  useServicesUnitDistribution
} from './services'

const LIST_PATH = '/condominiums/condominiums'

const distributionHeader = (goBack: string, condoName: string): ContentHeader =>
  childHeader(commonHeaders.condominiums.condominiums, {
    title: 'Distribuição Unidades',
    goBack,
    crumb: condoName || 'Condomínio'
  })

const toLinks = (items: IUnitDistributionItem[]) =>
  Object.fromEntries(items.map((item) => [item.serialNumber, item.kindValueIds]))

const UnitDistribution = () => {
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const condoId = condominiumId ?? ''
  const listPath = useOriginPath(LIST_PATH)
  const { theme } = useTheme()

  const {
    condoName,
    tree,
    distribution,
    serials,
    lockers,
    getDistribution,
    loadingDistribution
  } = useServicesUnitDistribution(condoId)
  const { putDistribution, savingDistribution: saving } =
    useServicesSaveUnitDistribution()

  const saved = useMemo(() => toLinks(distribution), [distribution])
  const [links, setLinks] = useState<Record<string, string[]>>(saved)
  const [linksBase, setLinksBase] = useState(saved)
  if (linksBase !== saved) {
    setLinksBase(saved)
    setLinks(saved)
  }

  const changed = serials.filter((serial) => !sameLinks(links[serial], saved[serial]))
  const uncovered = uncoveredGroups(tree, serials.map((serial) => links[serial] ?? []))
  const uncoveredTotal = uncovered.reduce((sum, node) => sum + node.leafCount, 0)

  const handleLink = (serialNumber: string, nodeId: string) => {
    const node = tree.byId.get(nodeId)
    if (!node) return
    const result = linkNode(links[serialNumber] ?? [], node, tree)

    if (result.kind === 'already') {
      toast(`${pathLabel(node)} já está vinculado ao ${serialNumber}.`)
      return
    }
    if (result.kind === 'covered') {
      toast(`${pathLabel(node)} já é atendido pelo ${serialNumber} por meio de ${pathLabel(result.by)}.`)
      return
    }
    setLinks((current) => ({ ...current, [serialNumber]: result.links }))
  }

  const handleUnlink = (serialNumber: string, nodeId: string) =>
    setLinks((current) => ({
      ...current,
      [serialNumber]: (current[serialNumber] ?? []).filter((id) => id !== nodeId)
    }))

  const handleSave = async () => {
    await toast.promise(
      putDistribution(condoId, {
        modulockers: changed.map((serialNumber) => ({
          serialNumber,
          kindValueIds: links[serialNumber] ?? []
        }))
      }),
      {
        loading: 'Salvando a distribuição...',
        success: `Distribuição salva. ${changed.join(', ')} vai receber de novo as unidades e os destinatários.`,
        error: 'Falha ao salvar a distribuição.'
      }
    )
    await getDistribution()
  }

  return (
    <ContentWrapper contentHeader={distributionHeader(listPath, condoName)}>
      <PageContent>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="max-w-3xl text-sm" style={{ color: theme.text.opacity }}>
              Arraste um bloco, ou o grupo de unidades de um bloco, até um
              modulocker: ele passa a atender só o que está abaixo do nó.
              Modulocker sem vínculo atende todas as unidades do condomínio. O ✕
              no nó desfaz o vínculo.
            </p>
            <div className="flex gap-2">
              <Button
                label="Descartar"
                variant="outline"
                disabled={!changed.length || saving}
                onClick={() => setLinks(saved)}
              />
              <Button
                label="Salvar"
                disabled={!changed.length || saving}
                onClick={() => void handleSave()}
              />
            </div>
          </div>

          {loadingDistribution ? (
            <p style={{ color: theme.text.opacity }}>Carregando a hierarquia do condomínio...</p>
          ) : !serials.length ? (
            <p style={{ color: theme.text.opacity }}>
              Este condomínio ainda não tem modulocker.
            </p>
          ) : !tree.total ? (
            <p style={{ color: theme.text.opacity }}>
              Este condomínio ainda não tem unidades cadastradas.
            </p>
          ) : (
            <DistributionBoard
              tree={tree}
              lockers={lockers}
              links={links}
              onLink={handleLink}
              onUnlink={handleUnlink}
            />
          )}

          {tree.flat && (
            <p className="rounded-md px-4 py-3 text-sm" style={{ background: theme.background.primary }}>
              Este condomínio tem um só nível de unidades. Todos os modulockers
              atendem o condomínio inteiro; a distribuição não se aplica.
            </p>
          )}

          {uncovered.length > 0 && (
            <p
              className="rounded-md px-4 py-3 text-sm"
              style={{ background: theme.background.primary, color: theme.text.warning }}
            >
              <strong>{uncoveredTotal} unidades</strong> não são atendidas por
              nenhum modulocker:{' '}
              {uncovered.map((node) => `${pathLabel(node)} (${unitsLabel(node)})`).join(', ')}.
              Destinatários dessas unidades não aparecem em nenhum equipamento.
            </p>
          )}

          {changed.length > 0 && (
            <p className="text-sm" style={{ color: theme.text.opacity }}>
              Ao salvar, {changed.join(', ')} será zerado e receberá de novo só as
              unidades e os destinatários do recorte. Os demais não são tocados.
            </p>
          )}
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default UnitDistribution
