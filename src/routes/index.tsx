import { Suspense, useEffect, useMemo, type JSX } from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate
} from 'react-router-dom'
import { appDataStore, useSession } from '../store'
import { ErrorBoundary } from '@/components/common'
import { Spinner } from '@/components/common/loading'
import { AppShellSkeleton } from '@/components/wrappers-view'
import { setNavigator } from '@/helpers/navigation'
import { hasStorageNotice } from '@/helpers/storage-version'
import { useAccountSwitchLanding } from '@/services/authentication'
import { lazyPage } from './lazy-page'

// Authentication
const Login = lazyPage(() => import('@/pages/authentication/login'))
const ForgotPassword = lazyPage(
  () => import('@/pages/authentication/forgot-password')
)
const ResetPassword = lazyPage(
  () => import('@/pages/authentication/reset-password')
)
// Errors
const PermissionError = lazyPage(() => import('@/pages/errors/permission'))
const NotFoundError = lazyPage(() => import('@/pages/errors/not-found'))
const NotFoundPublicError = lazyPage(
  () => import('@/pages/errors/not-found-public')
)
// Dashboards
const ParkHealthDashboard = lazyPage(
  () => import('@/pages/dashboard/park-health')
)
const NocFrame = lazyPage(
  () => import('@/pages/dashboard/park-health/components/noc-frame')
)
const ParkDevicesPage = lazyPage(
  () => import('@/pages/dashboard/park-health/components/device-list-page')
)
const ParkVersionPage = lazyPage(
  () => import('@/pages/dashboard/park-health/components/version-detail-page')
)
const ParkEvoDashboard = lazyPage(() => import('@/pages/dashboard/park-evo'))
const ParkGeneralDashboard = lazyPage(
  () => import('@/pages/dashboard/park-general')
)
const ParkSelfStorageDashboard = lazyPage(
  () => import('@/pages/dashboard/park-selfstorage')
)
const ParkSelfStorageModulockerList = lazyPage(
  () => import('@/pages/dashboard/park-selfstorage/list')
)
const ParkEvoOutboxEncomendasPage = lazyPage(
  () => import('@/pages/dashboard/park-evo/outbox-encomendas')
)
const ParkEvoOutboxUsuariosPage = lazyPage(
  () => import('@/pages/dashboard/park-evo/outbox-usuarios')
)
const PlatformHealthDashboard = lazyPage(
  () => import('@/pages/dashboard/platform-health')
)
const PlatformIndicatorDetailPage = lazyPage(
  () => import('@/pages/dashboard/platform-health/detail')
)
const ParkEvoDeviceListPage = lazyPage(
  () => import('@/pages/dashboard/park-evo/list')
)
const ParkEvoDeviceDetailPage = lazyPage(
  () => import('@/pages/dashboard/park-evo/detail')
)
const IntegratorMetricsPage = lazyPage(
  () => import('@/pages/integrators/metrics')
)
const Events = lazyPage(() => import('@/pages/dashboard/events'))
const Details = lazyPage(() => import('@/pages/dashboard/details'))
const Instability = lazyPage(() => import('@/pages/dashboard/instability'))
const SitesDashboard = lazyPage(() => import('@/pages/dashboard/sites'))
// Legacy
const LegacyDashboard = lazyPage(() => import('@/pages/legacy/dashboard'))
const LegacyEvents = lazyPage(() => import('@/pages/legacy/events'))
const LegacyModulocker = lazyPage(() => import('@/pages/legacy/modulocker'))
const LegacyControlPanel = lazyPage(
  () => import('@/pages/legacy/control-panel')
)
const LegacyCommandCenter = lazyPage(
  () => import('@/pages/legacy/command-center')
)
const LegacyTransactions = lazyPage(() => import('@/pages/legacy/transactions'))
const LegacyResidents = lazyPage(() => import('@/pages/legacy/residents'))
const LegacyMaintenance = lazyPage(() => import('@/pages/legacy/maintenance'))
const LegacyMaintenanceEdit = lazyPage(
  () => import('@/pages/legacy/maintenance/edit')
)
const LegacyTransactionDetails = lazyPage(
  () => import('@/pages/legacy/transactions/details')
)
const LegacyBrokerConnection = lazyPage(
  () => import('@/pages/legacy/broker-connection')
)
// Voltstation
const VoltstationCampaign = lazyPage(
  () => import('@/pages/voltstation/campaign')
)
const VoltstationControlPanel = lazyPage(
  () => import('@/pages/voltstation/control-panel')
)
const VoltstationCampaignAdd = lazyPage(
  () => import('@/pages/voltstation/campaign/add')
)
const VoltstationCampaignEdit = lazyPage(
  () => import('@/pages/voltstation/campaign/edit')
)
const VoltstationDevices = lazyPage(() => import('@/pages/voltstation/devices'))
const VoltstationDevicesEdit = lazyPage(
  () => import('@/pages/voltstation/devices/edit')
)
const VoltstationDevicesDraftSettings = lazyPage(
  () => import('@/pages/voltstation/devices/draftsettings')
)
const VoltstationEvents = lazyPage(() => import('@/pages/voltstation/events'))
const VoltstationFiles = lazyPage(() => import('@/pages/voltstation/files'))
const VoltstationInvites = lazyPage(() => import('@/pages/voltstation/invites'))
const VoltstationOwners = lazyPage(() => import('@/pages/voltstation/owners'))
const VoltstationRemoteApk = lazyPage(
  () => import('@/pages/voltstation/remote-apk')
)
const VoltstationTransferDevices = lazyPage(
  () => import('@/pages/voltstation/transfer-devices')
)
const VoltstationOwnersInvite = lazyPage(
  () => import('@/pages/voltstation/owners/invite')
)
const VoltstationOwnersAcceptInvite = lazyPage(
  () => import('@/pages/voltstation/owners/accept-invite')
)
const VoltstationOwnersEdit = lazyPage(
  () => import('@/pages/voltstation/owners/edit')
)
// Condominiums
const CondoCondominiums = lazyPage(
  () => import('@/pages/condominiums/condominiums')
)
const CondoCondominiumsAdd = lazyPage(
  () => import('@/pages/condominiums/condominiums/add')
)
const CondoCondominiumsEdit = lazyPage(
  () => import('@/pages/condominiums/condominiums/edit')
)
const CondoCondominiumsComplements = lazyPage(
  () => import('@/pages/condominiums/condominiums/complements')
)
const CondoCondominiumsUnitDistribution = lazyPage(
  () => import('@/pages/condominiums/condominiums/unit-distribution')
)
const CondoDeliveryCategories = lazyPage(
  () => import('@/pages/condominiums/condominiums/delivery-categories')
)
const CondoDeliveryCategory = lazyPage(
  () => import('@/pages/condominiums/condominiums/delivery-categories/category')
)
const CondoDeliveryCategoryUnits = lazyPage(
  () => import('@/pages/condominiums/condominiums/delivery-categories/units')
)
const CondoDeliveryCategoryPolicy = lazyPage(
  () => import('@/pages/condominiums/condominiums/delivery-categories/policy')
)
const CondoMapPage = lazyPage(() => import('@/pages/condominiums/map'))
const CondoAgents = lazyPage(() => import('@/pages/condominiums/agents'))
const CondoAgentsAdd = lazyPage(() => import('@/pages/condominiums/agents/add'))
const CondoAgentsChangeAdmin = lazyPage(
  () => import('@/pages/condominiums/agents/change-admin')
)
const CondoAgentsInviteAdmin = lazyPage(
  () => import('@/pages/condominiums/agents/invite-admin')
)
const CondoAgentsInviteAccept = lazyPage(
  () => import('@/pages/condominiums/agents/invite')
)
const CondoAgentsEdit = lazyPage(
  () => import('@/pages/condominiums/agents/edit')
)
const CondoAgentsPhone = lazyPage(
  () => import('@/pages/condominiums/agents/phone')
)
const CondoModulockers = lazyPage(
  () => import('@/pages/condominiums/modulockers')
)
const CondoModulockerAdd = lazyPage(
  () => import('@/pages/condominiums/modulockers/add')
)
const CondoModulockerEdit = lazyPage(
  () => import('@/pages/condominiums/modulockers/edit')
)
const CondoModulockerBoxes = lazyPage(
  () => import('@/pages/condominiums/modulockers/boxes')
)
const CondoModulockerSettings = lazyPage(
  () => import('@/pages/condominiums/modulockers/settings')
)
const CondoSettingsTemplate = lazyPage(
  () => import('@/pages/condominiums/modulockers/settings/list')
)
const CondoSettingsTemplateAdd = lazyPage(
  () => import('@/pages/condominiums/modulockers/settings/add')
)
const CondoModulockerAddModule = lazyPage(
  () => import('@/pages/condominiums/modulockers/add-module')
)
const CondoImportPipeline = lazyPage(
  () => import('@/pages/condominiums/import-pipeline')
)
const CondoImportPipelineDetail = lazyPage(
  () => import('@/pages/condominiums/import-pipeline/detail')
)
const Invites = lazyPage(() => import('@/pages/condominiums/invites'))
const Residents = lazyPage(() => import('@/pages/condominiums/residents'))
const CondoResidentAdd = lazyPage(
  () => import('@/pages/condominiums/residents/add')
)
const CondoResidentEdit = lazyPage(
  () => import('@/pages/condominiums/residents/edit')
)
// Destinatários no escopo de um condomínio (mesma view, breadcrumbs/goBack próprios)
const CondoScopedResidentsList = lazyPage(
  () => import('@/pages/condominiums/condominiums/residents/list')
)
const CondoLegacyResidentEdit = lazyPage(
  () => import('@/pages/condominiums/residents/edit/legacy')
)
const CondoScopedLegacyResidentEdit = lazyPage(
  () => import('@/pages/condominiums/condominiums/residents/legacy-edit')
)
const CondoScopedResidentAdd = lazyPage(
  () => import('@/pages/condominiums/condominiums/residents/add')
)
const CondoScopedResidentEdit = lazyPage(
  () => import('@/pages/condominiums/condominiums/residents/edit')
)
const Transactions = lazyPage(() => import('@/pages/condominiums/transactions'))
const TransactionDetails = lazyPage(
  () => import('@/pages/condominiums/transactions/details')
)
const CondoControlPanel = lazyPage(
  () => import('@/pages/condominiums/control-panel')
)
const CondoDashboard = lazyPage(() => import('@/pages/condominiums/dashboard'))
const CondoEvents = lazyPage(() => import('@/pages/condominiums/events'))
const CondoResidentRegister = lazyPage(
  () => import('@/pages/condominiums/resident-register')
)
const CondoResidentTermsAccept = lazyPage(
  () => import('@/pages/condominiums/resident-terms-accept')
)
const CondoResidentImports = lazyPage(
  () => import('@/pages/condominiums/resident-imports')
)
const CondoResidentImportNew = lazyPage(
  () => import('@/pages/condominiums/resident-imports/new')
)
const CondoResidentImportPlan = lazyPage(
  () => import('@/pages/condominiums/resident-imports/plan')
)
const CondoResidentImportDetail = lazyPage(
  () => import('@/pages/condominiums/resident-imports/detail')
)
const CondoResidentImportItemEdit = lazyPage(
  () => import('@/pages/condominiums/resident-imports/edit-item')
)
const CondoResidentEnrolls = lazyPage(
  () => import('@/pages/condominiums/resident-enrolls')
)
const CondoResidentEnrollAdd = lazyPage(
  () => import('@/pages/condominiums/resident-enrolls/add')
)
const CondoResidentEnrollDetail = lazyPage(
  () => import('@/pages/condominiums/resident-enrolls/detail')
)
const CondoLegacyResidentEnrollAdd = lazyPage(
  () => import('@/pages/condominiums/condominiums/legacy-complements/add')
)
// Template
const TemplateModules = lazyPage(() => import('@/pages/template/modules'))
const TemplateModulesAdd = lazyPage(
  () => import('@/pages/template/modules/add')
)
const TemplateModulesEdit = lazyPage(
  () => import('@/pages/template/modules/edit')
)
const TemplateSet = lazyPage(() => import('@/pages/template/set'))
const TemplateSetAdd = lazyPage(() => import('@/pages/template/set/add'))
const TemplateSetEdit = lazyPage(() => import('@/pages/template/set/edit'))
// Profiles
const ProfilesPages = lazyPage(() => import('@/pages/profiles/pages'))
const ProfilesRoutes = lazyPage(() => import('@/pages/profiles/routes'))
const ProfilesProfiles = lazyPage(() => import('@/pages/profiles/profiles'))
const ProfilesAddProfile = lazyPage(
  () => import('@/pages/profiles/profiles/add')
)
const ProfilesEditProfile = lazyPage(
  () => import('@/pages/profiles/profiles/edit')
)
const ProfilesResources = lazyPage(() => import('@/pages/profiles/resources'))
const ProfilesAddResource = lazyPage(
  () => import('@/pages/profiles/resources/add')
)
const ProfilesEditResource = lazyPage(
  () => import('@/pages/profiles/resources/edit')
)
// Guarda Volumes
const GuardaVolumesOwners = lazyPage(
  () => import('@/pages/self-storage/owners')
)
const GuardaVolumesLocals = lazyPage(
  () => import('@/pages/self-storage/locals')
)
const GuardaVolumesLocalsAdd = lazyPage(
  () => import('@/pages/self-storage/locals/add')
)
const GuardaVolumesLocalsEdit = lazyPage(
  () => import('@/pages/self-storage/locals/edit')
)
const GuardaVolumesLocations = lazyPage(
  () => import('@/pages/self-storage/locations')
)
const GuardaVolumesPayments = lazyPage(
  () => import('@/pages/self-storage/payments')
)
const GuardaVolumesOperations = lazyPage(
  () => import('@/pages/self-storage/operations')
)
const GuardaVolumesBilling = lazyPage(
  () => import('@/pages/self-storage/billing')
)
const GuardaVolumesModulockers = lazyPage(
  () => import('@/pages/self-storage/modulockers')
)
const GuardaVolumesModulockersAdd = lazyPage(
  () => import('@/pages/self-storage/modulockers/add')
)
const GuardaVolumesModulockersEdit = lazyPage(
  () => import('@/pages/self-storage/modulockers/edit')
)
const GuardaVolumesControlPanel = lazyPage(
  () => import('@/pages/self-storage/control-panel')
)
const GuardaVolumesAdmins = lazyPage(
  () => import('@/pages/self-storage/admins')
)
const GuardaVolumesAdminsAdd = lazyPage(
  () => import('@/pages/self-storage/admins/add')
)
const GuardaVolumesAdminsEdit = lazyPage(
  () => import('@/pages/self-storage/admins/edit')
)
const GuardaVolumesOwnersAdd = lazyPage(
  () => import('@/pages/self-storage/owners/add')
)
const GuardaVolumesOwnersEdit = lazyPage(
  () => import('@/pages/self-storage/owners/edit')
)
const GuardaVolumesOperationsAdd = lazyPage(
  () => import('@/pages/self-storage/operations/add')
)
const GuardaVolumesOperationsEdit = lazyPage(
  () => import('@/pages/self-storage/operations/edit')
)
const SelfStorageInvite = lazyPage(() => import('@/pages/self-storage/invite'))
const SelfStorageOffEvents = lazyPage(
  () => import('@/pages/self-storage-off/events')
)
const SelfStorageOffModulockers = lazyPage(
  () => import('@/pages/self-storage-off/modulockers')
)
// MLSW
const NetworkDevicesModems = lazyPage(
  () => import('@/pages/network-devices/modems')
)
const NetworkDevicesModemsAdd = lazyPage(
  () => import('@/pages/network-devices/modems/add')
)
const NetworkDevicesModemsEdit = lazyPage(
  () => import('@/pages/network-devices/modems/edit')
)
const NetworkDevicesModemsDashboard = lazyPage(
  () => import('@/pages/network-devices/modems/dashboard')
)
const NetworkDevicesModemsSettings = lazyPage(
  () => import('@/pages/network-devices/modems/settings')
)
const NetworkDevicesModemsClients = lazyPage(
  () => import('@/pages/network-devices/modems/clients')
)
const NetworkDevicesSites = lazyPage(
  () => import('@/pages/network-devices/sites')
)
const NetworkDevicesMap = lazyPage(() => import('@/pages/network-devices/map'))
const NetworkDevicesAssets = lazyPage(
  () => import('@/pages/network-devices/assets')
)
const MlswModulockers = lazyPage(() => import('@/pages/mlsw/modulockers'))
const MlswModulockersAdd = lazyPage(
  () => import('@/pages/mlsw/modulockers/add')
)
const MlswModulockersSettings = lazyPage(
  () => import('@/pages/mlsw/modulockers/settings')
)
const MlswVenues = lazyPage(() => import('@/pages/mlsw/venues'))
const MlswVenueSettings = lazyPage(() => import('@/pages/mlsw/venues/settings'))
const MlswRents = lazyPage(() => import('@/pages/mlsw/rents'))
const MlswSystemEvents = lazyPage(() => import('@/pages/mlsw/system-events'))
const MlswControlPanel = lazyPage(() => import('@/pages/mlsw/control-panel'))
const MlswArgus = lazyPage(() => import('@/pages/mlsw/argus'))
const MlswTemplates = lazyPage(() => import('@/pages/mlsw/templates'))
// Logs
const LogsAudit = lazyPage(() => import('@/pages/logs/audit'))
const LogsHttp = lazyPage(() => import('@/pages/logs/http'))
const LogsModulocker = lazyPage(() => import('@/pages/logs/logs-modulocker'))
// WhatsApp
const WppMessages = lazyPage(() => import('@/pages/whatsapp/messages'))
const WppMessageDetail = lazyPage(
  () => import('@/pages/whatsapp/messages/detail')
)
const ServiceSettings = lazyPage(
  () => import('@/pages/environment/service-settings')
)
const EnvironmentNotifications = lazyPage(
  () => import('@/pages/environment/notifications')
)
const EnvironmentUhura = lazyPage(() => import('@/pages/environment/uhura'))
const EnvironmentDelphi = lazyPage(() => import('@/pages/environment/delphi'))
const EnvironmentHooks = lazyPage(() => import('@/pages/environment/hooks'))
// Notifications
const Notifications = lazyPage(() => import('@/pages/notifications'))
// Emulators
const EmulatorsModulockerEvo = lazyPage(
  () => import('@/pages/emulators/modulocker-evo')
)
const EmulatorsModulockerCondo = lazyPage(
  () => import('@/pages/emulators/modulocker-condo')
)
const EmulatorsModulockerGuardaVolumes = lazyPage(
  () => import('@/pages/emulators/modulocker-guarda-volumes')
)
const EmulatorsModulockerSelfStorage = lazyPage(
  () => import('@/pages/emulators/modulocker-self-storage')
)

// Manufacturing
const ManufacturingBatch = lazyPage(() => import('@/pages/manufacturing/batch'))
const ManufacturingBatchAdd = lazyPage(
  () => import('@/pages/manufacturing/batch/add')
)
const ManufacturingBatchDetail = lazyPage(
  () => import('@/pages/manufacturing/batch/detail')
)
const ManufacturingBatchUpdate = lazyPage(
  () => import('@/pages/manufacturing/batch-update')
)
const ManufacturingBatchUpdateAdd = lazyPage(
  () => import('@/pages/manufacturing/batch-update/add')
)
const ManufacturingBatchUpdateDetail = lazyPage(
  () => import('@/pages/manufacturing/batch-update/detail')
)
const ManufacturingDevices = lazyPage(
  () => import('@/pages/manufacturing/devices')
)
const ManufacturingDevicesDetail = lazyPage(
  () => import('@/pages/manufacturing/devices/detail')
)
const ManufacturingTools = lazyPage(() => import('@/pages/manufacturing/tools'))
const ManufacturingToolsAdd = lazyPage(
  () => import('@/pages/manufacturing/tools/add')
)
const ManufacturingFirmwares = lazyPage(
  () => import('@/pages/manufacturing/firmwares')
)
const ManufacturingFirmwaresDetail = lazyPage(
  () => import('@/pages/manufacturing/firmwares/detail')
)
// Migrations
const MigrationsPlatform = lazyPage(() => import('@/pages/migrations/platform'))
const MigrationsPlatformAdd = lazyPage(
  () => import('@/pages/migrations/platform/add')
)
const MigrationsDeliveries = lazyPage(
  () => import('@/pages/migrations/deliveries')
)
const MigrationsPlatformDetail = lazyPage(
  () => import('@/pages/migrations/platform/detail')
)
// Support
const SupportLegacy = lazyPage(() => import('@/pages/support/legacy'))
const SupportLegacyAdd = lazyPage(() => import('@/pages/support/legacy/add'))
const SupportLegacyEdit = lazyPage(() => import('@/pages/support/legacy/edit'))
const SupportSelfStorage = lazyPage(
  () => import('@/pages/support/self-storage')
)
const SupportSelfStorageAdd = lazyPage(
  () => import('@/pages/support/self-storage/add')
)
const SupportSelfStorageEdit = lazyPage(
  () => import('@/pages/support/self-storage/edit')
)
const CondoCommands = lazyPage(() => import('@/pages/condominiums/commands'))
const CondoOcrAnalysis = lazyPage(
  () => import('@/pages/condominiums/ocr-analysis')
)
const CondoCrashAnalysis = lazyPage(
  () => import('@/pages/condominiums/crash-analysis')
)
const CondoCrashAnalysisDetail = lazyPage(
  () => import('@/pages/condominiums/crash-analysis/detail')
)
// Financial
const FinancialContracts = lazyPage(() => import('@/pages/financial/contracts'))
const FinancialAddContract = lazyPage(
  () => import('@/pages/financial/contracts/add')
)
const FinancialEditContract = lazyPage(
  () => import('@/pages/financial/contracts/edit')
)
const FinancialInvoices = lazyPage(() => import('@/pages/financial/invoices'))
const FinancialContractOwners = lazyPage(
  () => import('@/pages/financial/contract-owner')
)
const FinancialInvoicePayers = lazyPage(
  () => import('@/pages/financial/invoice-payer')
)
const FinancialAddInvoicePayer = lazyPage(
  () => import('@/pages/financial/invoice-payer/add')
)
const FinancialEditInvoicePayer = lazyPage(
  () => import('@/pages/financial/invoice-payer/edit')
)
const FinancialAddContractOwner = lazyPage(
  () => import('@/pages/financial/contract-owner/add')
)
const FinancialEditContractOwner = lazyPage(
  () => import('@/pages/financial/contract-owner/edit')
)
const FinancialPendingLeases = lazyPage(
  () => import('@/pages/financial/pending-leases')
)

const PUBLIC_PATHS = [
  '/authentication',
  '/password-recovery',
  '/resident-enroll',
  '/sign-on-condo',
  '/erro'
]

const PUBLIC_INVITE_PATHS = [
  /^\/condominiums\/agents\/invite\/[^/]+\/?$/,
  /^\/voltstation\/owners\/invite\/[^/]+\/?$/,
  /^\/invite\/[^/]+\/[^/]+\/?$/
]

/**
 * @param pathname rota atual
 * @returns `true` quando a rota é aberta (login, recuperação, cadastro de
 * morador ou aceite de convite) e não deve ser desviada para o login
 */
const isPublicPath = (pathname: string) =>
  PUBLIC_PATHS.some((path) => pathname.startsWith(path)) ||
  PUBLIC_INVITE_PATHS.some((pattern) => pattern.test(pathname))

const Router = () => {
  const { accountType, isAuthenticated } = useSession()
  const accountSwitch = appDataStore((state) => state.accountSwitch)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useAccountSwitchLanding()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    setNavigator(navigate)

    return () => setNavigator(null)
  }, [navigate])

  const NotFoundComponent: JSX.Element = useMemo(
    () => (isAuthenticated ? <NotFoundError /> : <NotFoundPublicError />),
    [isAuthenticated]
  )

  const RootComponent: JSX.Element = useMemo(() => {
    if (accountType === 'backoffice') {
      return <ParkHealthDashboard />
    }
    if (accountType === 'condomanager') {
      return <CondoCondominiums />
    }
    if (accountType === 'gvowner' || accountType === 'gvmanager') {
      return <GuardaVolumesBilling />
    }
    if (accountType === 'voltstationManager') {
      return <VoltstationDevices />
    }
    return <Navigate to="/authentication/login" replace />
  }, [accountType])

  const suspenseFallback: JSX.Element =
    isAuthenticated && !isPublicPath(pathname) ? (
      <AppShellSkeleton />
    ) : (
      <Spinner active />
    )

  if (accountSwitch !== 'idle') {
    return <AppShellSkeleton />
  }

  // Sem sessão e com aviso pendente, a rota profunda renderizaria, tomaria 401
  // e só então cairia no login — com o toast errado, de permissão.
  if (hasStorageNotice() && !isAuthenticated && !isPublicPath(pathname)) {
    return <Navigate to="/authentication/login" replace />
  }

  return (
    <ErrorBoundary resetKey={pathname}>
      <Suspense fallback={suspenseFallback}>
        <Routes>
          {/* Authentication Routes */}
          <Route path="authentication">
            <Route path="login" element={<Login />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
          </Route>
          {/* Recuperação de senha (fora da rota de autenticação) */}
          <Route path="password-recovery">
            <Route path=":slug" element={<ResetPassword />} />
          </Route>
          {/* Error Routes */}
          <Route path="erro">
            <Route path="permissao" element={<PermissionError />} />
            <Route path="nao-encontrado" element={NotFoundComponent} />
          </Route>
          {/* Dashboard Routes */}
          <Route path="dashboards">
            <Route path="park">
              <Route path="" element={<ParkHealthDashboard />} />
              <Route path="noc" element={<NocFrame />} />
              <Route path="afetados/:tipo" element={<ParkDevicesPage />} />
              <Route path="versoes/:versao" element={<ParkVersionPage />} />
              <Route path="integradores" element={<IntegratorMetricsPage />} />
              <Route path="offline" element={<Events event="offline" />} />
              <Route path="controlpanel">
                <Route path=":serialNumber" element={<LegacyControlPanel />} />
              </Route>
              <Route path="details">
                <Route path=":condominium" element={<Details />} />
              </Route>
              <Route path="instability" element={<Instability />} />
            </Route>
            <Route path="park-evo">
              <Route path="" element={<ParkEvoDashboard />} />
              <Route path="dispositivos">
                <Route path="" element={<ParkEvoDeviceListPage />} />
                <Route path=":serialNumber">
                  <Route path="" element={<ParkEvoDeviceDetailPage />} />
                  <Route
                    path="encomendas/:transactionId"
                    element={<TransactionDetails />}
                  />
                </Route>
              </Route>
              <Route
                path="afetados/:tipo"
                element={<ParkEvoDeviceListPage />}
              />
              <Route
                path="outbox-encomendas"
                element={<ParkEvoOutboxEncomendasPage />}
              />
              <Route
                path="outbox-usuarios"
                element={<ParkEvoOutboxUsuariosPage />}
              />
            </Route>
            <Route path="park-general" element={<ParkGeneralDashboard />} />
            <Route path="park-selfstorage">
              <Route path="" element={<ParkSelfStorageDashboard />} />
              <Route
                path="modulockers/:filtro"
                element={<ParkSelfStorageModulockerList />}
              />
            </Route>
            <Route path="platform-health">
              <Route path="" element={<PlatformHealthDashboard />} />
              <Route
                path="afetados/:key"
                element={<PlatformIndicatorDetailPage />}
              />
            </Route>
            <Route path="sites" element={<SitesDashboard />} />
          </Route>
          {/* Resident Enrollment Routes */}
          <Route path="resident-enroll">
            <Route path=":token" element={<CondoResidentRegister />} />
          </Route>
          <Route path="sign-on-condo">
            <Route path=":slug" element={<CondoResidentTermsAccept />} />
          </Route>
          {/* Condominiums Routes */}
          <Route path="condominiums">
            <Route path="mapa" element={<CondoMapPage />} />
            <Route path="resident-imports" element={<CondoResidentImports />} />
            <Route path="condominiums">
              <Route path="" element={<CondoCondominiums />} />
              <Route path="add" element={<CondoCondominiumsAdd />} />
              <Route
                path="edit/:condominiumId/:state?"
                element={<CondoCondominiumsEdit />}
              />
              <Route
                path="complements/:condominiumId"
                element={<CondoCondominiumsComplements />}
              />
              <Route
                path="unit-distribution/:condominiumId"
                element={<CondoCondominiumsUnitDistribution />}
              />
              <Route
                path="delivery-categories/:condominiumId"
                element={<CondoDeliveryCategories />}
              />
              <Route
                path="delivery-categories/:condominiumId/category/new"
                element={<CondoDeliveryCategory />}
              />
              <Route
                path="delivery-categories/:condominiumId/category/:categoryId"
                element={<CondoDeliveryCategory />}
              />
              <Route
                path="delivery-categories/:condominiumId/category/:categoryId/units/new"
                element={<CondoDeliveryCategoryUnits />}
              />
              <Route
                path="delivery-categories/:condominiumId/policy/new"
                element={<CondoDeliveryCategoryPolicy />}
              />
              <Route
                path="delivery-categories/:condominiumId/policy/:policyId"
                element={<CondoDeliveryCategoryPolicy />}
              />
              <Route path="agents/:condominiumId" element={<CondoAgents />} />
              <Route
                path="agents/add/:condominiumId"
                element={<CondoAgentsAdd />}
              />
              <Route
                path="agents/edit/:agentId"
                element={<CondoAgentsEdit />}
              />
              <Route
                path="agents/change-admin/:condominiumId"
                element={<CondoAgentsChangeAdmin />}
              />
              <Route
                path="agents/change-admin/invite/:condominiumId"
                element={<CondoAgentsInviteAdmin />}
              />
              <Route
                path="agents/phone/:condominiumId"
                element={<CondoAgentsPhone />}
              />
              <Route
                path="residents/:condominiumId"
                element={<CondoScopedResidentsList />}
              />
              <Route
                path="residents/add/:condominiumId/"
                element={<CondoScopedResidentAdd />}
              />
              <Route
                path="residents/:condominiumId/edit/:residentId"
                element={<CondoScopedResidentEdit />}
              />
              <Route
                path="residents/:condominiumId/legacy-edit/:residentId"
                element={<CondoScopedLegacyResidentEdit />}
              />
              <Route
                path="resident-imports/new"
                element={<CondoResidentImportNew />}
              />
              <Route
                path="resident-imports/new/:condominiumId"
                element={<CondoResidentImportNew />}
              />
              <Route
                path="resident-imports/:condominiumId"
                element={<CondoResidentImports />}
              />
              <Route
                path="resident-imports/:condominiumId/plan/:planId"
                element={<CondoResidentImportPlan />}
              />
              <Route
                path="resident-imports/:condominiumId/detail/:importId"
                element={<CondoResidentImportDetail />}
              />
              <Route
                path="resident-imports/:condominiumId/detail/:importId/item/:itemId"
                element={<CondoResidentImportItemEdit />}
              />
              <Route
                path="resident-enrolls/:condominiumId"
                element={<CondoResidentEnrolls />}
              />
              <Route
                path="resident-enrolls/add/:condominiumId"
                element={<CondoResidentEnrollAdd />}
              />
              <Route
                path="resident-enrolls/:condominiumId/detail/:enrollId"
                element={<CondoResidentEnrollDetail />}
              />
              <Route
                path="legacy-complements/add/:condominiumId"
                element={<CondoLegacyResidentEnrollAdd />}
              />
              <Route path="transactions/:condominiumId">
                <Route path="" element={<Transactions />} />
                <Route path=":transactionId" element={<TransactionDetails />} />
                <Route path="lg">
                  <Route path="" element={<LegacyTransactions />} />
                  <Route
                    path=":transactionId"
                    element={<LegacyTransactionDetails />}
                  />
                </Route>
              </Route>

              <Route path=":condominiumId" element={<CondoCondominiums />} />
            </Route>
            {/* Aceite público de convite de administrador (não requer login) */}
            <Route path="agents">
              <Route path="invite">
                <Route path=":token" element={<CondoAgentsInviteAccept />} />
              </Route>
            </Route>
            <Route path="draftsettings">
              <Route path="" element={<CondoSettingsTemplate />} />
              <Route path="add" element={<CondoSettingsTemplateAdd />} />
            </Route>
            <Route path="modulockers">
              <Route path="" element={<CondoModulockers />} />
              <Route path="add" element={<CondoModulockerAdd />} />
              <Route
                path="edit/:serialNumber"
                element={<CondoModulockerEdit />}
              />
              <Route
                path="boxes/:serialNumber"
                element={<CondoModulockerBoxes />}
              />
              <Route
                path="settings/:serialNumber"
                element={<CondoModulockerSettings />}
              />
              <Route
                path="add-module/:serialNumber"
                element={<CondoModulockerAddModule />}
              />
            </Route>
            <Route path="invites">
              <Route path="" element={<Invites />} />
            </Route>
            <Route path="import-pipeline">
              <Route path="" element={<CondoImportPipeline />} />
              <Route
                path=":pipelineId"
                element={<CondoImportPipelineDetail />}
              />
            </Route>
            <Route path="residents">
              <Route path="" element={<Residents />} />
              <Route path="add" element={<CondoResidentAdd />} />
              {/* Sem condomínio na rota: quem abre pela lista de destinatários
                  escolhe o condomínio na própria tela. */}
              <Route path="enroll/add" element={<CondoResidentEnrollAdd />} />
              <Route path="edit/:residentId" element={<CondoResidentEdit />} />
              <Route
                path="legacy-edit/:residentId"
                element={<CondoLegacyResidentEdit />}
              />
            </Route>
            <Route path="transactions">
              <Route path="" element={<Transactions />} />
              <Route path=":transactionId" element={<TransactionDetails />} />
            </Route>
            <Route path="controlpanel">
              <Route path="" element={<CondoControlPanel />} />
              <Route path=":serialNumber" element={<CondoControlPanel />} />
            </Route>
            <Route path="dashboard">
              <Route path="" element={<CondoDashboard />} />
              <Route path="n/:condoId" element={<CondoDashboard />} />
              <Route path="l/:condoId" element={<LegacyDashboard />} />
            </Route>
            <Route path="events">
              <Route path="" element={<CondoEvents />} />
            </Route>
            <Route path="commands">
              <Route path="" element={<CondoCommands />} />
              <Route path=":serialNumber" element={<CondoCommands />} />
            </Route>
            <Route path="ocr-analysis">
              <Route path="" element={<CondoOcrAnalysis />} />
              <Route path=":serialNumber" element={<CondoOcrAnalysis />} />
            </Route>
            <Route path="crash-analysis">
              <Route path="" element={<CondoCrashAnalysis />} />
              <Route path=":serialNumber" element={<CondoCrashAnalysis />} />
              <Route
                path=":serialNumber/:collectionId"
                element={<CondoCrashAnalysisDetail />}
              />
            </Route>
          </Route>
          {/* Profiles Routes */}
          <Route path="profile">
            <Route path="page">
              <Route path="" element={<ProfilesPages />} />
            </Route>
            <Route path="endpoints">
              <Route path="" element={<ProfilesRoutes />} />
            </Route>
            <Route path="profile">
              <Route path="" element={<ProfilesProfiles />} />
              <Route path="add" element={<ProfilesAddProfile />} />
              <Route path=":profileId" element={<ProfilesEditProfile />} />
            </Route>
            <Route path="resources">
              <Route path="" element={<ProfilesResources />} />
              <Route path="add" element={<ProfilesAddResource />} />
              <Route path=":resourceId" element={<ProfilesEditResource />} />
            </Route>
          </Route>
          {/* Legacy Routes */}
          <Route path="legacy">
            <Route path="dashboard">
              <Route path="" element={<LegacyDashboard />} />
            </Route>
            <Route path="events">
              <Route path="" element={<LegacyEvents />} />
            </Route>
            <Route path="modulocker">
              <Route path="" element={<LegacyModulocker />} />
              <Route path="controlpanel">
                <Route path=":serialNumber" element={<LegacyControlPanel />} />
              </Route>
            </Route>
            <Route path="controlpanel">
              <Route path="" element={<LegacyControlPanel />} />
              <Route path=":serialNumber" element={<LegacyControlPanel />} />
            </Route>
            <Route path="commandcenter">
              <Route path="" element={<LegacyCommandCenter />} />
              <Route path=":serialNumber" element={<LegacyCommandCenter />} />
            </Route>
            <Route path="brokerconnection">
              <Route path="" element={<LegacyBrokerConnection />} />
              <Route
                path=":serialNumber"
                element={<LegacyBrokerConnection />}
              />
            </Route>
            <Route path="transactions">
              <Route path="" element={<LegacyTransactions />} />
              <Route
                path=":transactionId"
                element={<LegacyTransactionDetails />}
              />
            </Route>
            <Route path="residents">
              <Route path="" element={<LegacyResidents />} />
            </Route>
            <Route path="maintenance">
              <Route path="" element={<LegacyMaintenance />} />
              <Route path=":id" element={<LegacyMaintenanceEdit />} />
            </Route>
          </Route>
          {/* Voltstation Routes */}
          <Route path="voltstation">
            <Route path="campaign">
              <Route path="" element={<VoltstationCampaign />} />
              <Route path="add" element={<VoltstationCampaignAdd />} />
              <Route
                path="edit/:campaignId"
                element={<VoltstationCampaignEdit />}
              />
            </Route>
            <Route path="control-panel">
              <Route path="" element={<VoltstationControlPanel />} />
              <Route
                path=":serialNumber"
                element={<VoltstationControlPanel />}
              />
            </Route>
            <Route path="devices">
              <Route path="" element={<VoltstationDevices />} />
              <Route
                path="edit/:deviceId"
                element={<VoltstationDevicesEdit />}
              />
              <Route
                path="draftsettings/:deviceId"
                element={<VoltstationDevicesDraftSettings />}
              />
            </Route>
            <Route path="events">
              <Route path="" element={<VoltstationEvents />} />
            </Route>
            <Route path="files">
              <Route path="" element={<VoltstationFiles />} />
            </Route>
            <Route path="invites">
              <Route path="" element={<VoltstationInvites />} />
            </Route>
            <Route path="owners">
              <Route path="" element={<VoltstationOwners />} />
              <Route path="invite">
                <Route path="" element={<VoltstationOwnersInvite />} />
                {/* Aceite público de convite (não requer login) — mesmo path dos links de e-mail do app legado */}
                <Route
                  path=":inviteId"
                  element={<VoltstationOwnersAcceptInvite />}
                />
              </Route>
              <Route path="edit/:ownerId" element={<VoltstationOwnersEdit />} />
            </Route>
            <Route path="remote-apk">
              <Route path="" element={<VoltstationRemoteApk />} />
            </Route>
            <Route path="transfer-devices">
              <Route path="" element={<VoltstationTransferDevices />} />
            </Route>
          </Route>
          {/* Invites Routes */}
          {/* Aceite público de convite do Guarda Volumes (não requer login) */}
          <Route path="invite">
            <Route path=":inviteType">
              <Route path=":inviteId" element={<SelfStorageInvite />} />
            </Route>
          </Route>
          {/* MLSW Routes */}
          <Route path="network-devices">
            <Route path="modems">
              <Route path="" element={<NetworkDevicesModems />} />
              <Route path="add" element={<NetworkDevicesModemsAdd />} />
              <Route path=":id" element={<NetworkDevicesModemsDashboard />} />
              <Route path=":id/edit" element={<NetworkDevicesModemsEdit />} />
              <Route
                path=":id/settings"
                element={<NetworkDevicesModemsSettings />}
              />
              <Route
                path=":id/clients"
                element={<NetworkDevicesModemsClients />}
              />
            </Route>
            <Route path="sites" element={<NetworkDevicesSites />} />
            <Route path="map" element={<NetworkDevicesMap />} />
            <Route path="assets" element={<NetworkDevicesAssets />} />
          </Route>

          <Route path="mlsw">
            <Route path="modulockers">
              <Route path="" element={<MlswModulockers />} />
              <Route path="add" element={<MlswModulockersAdd />} />
              <Route
                path=":id/settings"
                element={<MlswModulockersSettings />}
              />
            </Route>
            <Route path="locais">
              <Route path="" element={<MlswVenues />} />
              <Route path=":id/settings" element={<MlswVenueSettings />} />
            </Route>
            <Route path="eventos" element={<MlswVenues />} />
            <Route path="reservas" element={<MlswRents />} />
            <Route path="eventos-sistema" element={<MlswSystemEvents />} />
            <Route path="painel">
              <Route path="" element={<MlswControlPanel />} />
              <Route path=":serialNumber" element={<MlswControlPanel />} />
            </Route>
            <Route path="argus" element={<MlswArgus />} />
            <Route path="templates" element={<MlswTemplates />} />
          </Route>
          {/* Logs Routes */}
          <Route path="logs">
            <Route path="audit">
              <Route path="" element={<LogsAudit />} />
            </Route>
            <Route path="http">
              <Route path="" element={<LogsHttp />} />
            </Route>
            <Route path="modulocker">
              <Route path="" element={<LogsModulocker />} />
            </Route>
          </Route>
          {/* WhatsApp Routes */}
          <Route path="whatsapp">
            <Route path="messages">
              <Route path="" element={<WppMessages />} />
              <Route path=":messageId" element={<WppMessageDetail />} />
            </Route>
          </Route>
          <Route path="ambiente">
            <Route path="parametros-servicos" element={<ServiceSettings />} />
            <Route path="notificacoes" element={<EnvironmentNotifications />} />
            <Route path="uhura" element={<EnvironmentUhura />} />
            <Route path="delphi" element={<EnvironmentDelphi />} />
            <Route path="hooks" element={<EnvironmentHooks />} />
          </Route>
          <Route path="notificacoes" element={<Notifications />} />
          {/* Manufacturing Routes */}
          <Route path="emuladores">
            <Route path="modulocker-evo" element={<EmulatorsModulockerEvo />} />
            <Route
              path="modulocker-condo"
              element={<EmulatorsModulockerCondo />}
            />
            <Route
              path="modulocker-guarda-volumes"
              element={<EmulatorsModulockerGuardaVolumes />}
            />
            <Route
              path="modulocker-self-storage"
              element={<EmulatorsModulockerSelfStorage />}
            />
          </Route>

          <Route path="fabricacao">
            <Route path="lotes">
              <Route path="" element={<ManufacturingBatch />} />
              <Route path="add" element={<ManufacturingBatchAdd />} />
              <Route path=":id" element={<ManufacturingBatchDetail />} />
            </Route>
            <Route path="atualizacao-em-lote">
              <Route path="" element={<ManufacturingBatchUpdate />} />
              <Route path="add" element={<ManufacturingBatchUpdateAdd />} />
              <Route path=":id" element={<ManufacturingBatchUpdateDetail />} />
            </Route>
            <Route path="dispositivos">
              <Route path="" element={<ManufacturingDevices />} />
              <Route path=":id" element={<ManufacturingDevicesDetail />} />
            </Route>
            <Route path="firmwares">
              <Route path="" element={<ManufacturingFirmwares />} />
              <Route path=":id" element={<ManufacturingFirmwaresDetail />} />
            </Route>
            <Route path="ferramentas">
              <Route path="" element={<ManufacturingTools />} />
              <Route path="add" element={<ManufacturingToolsAdd />} />
            </Route>
          </Route>
          {/* Migrations Routes */}
          <Route path="migrations">
            <Route path="platform">
              <Route path="" element={<MigrationsPlatform />} />
              <Route path="add" element={<MigrationsPlatformAdd />} />
              <Route path=":id" element={<MigrationsPlatformDetail />} />
            </Route>
            <Route path="encomendas" element={<MigrationsDeliveries />} />
          </Route>
          {/* Support Routes */}
          <Route path="support">
            <Route path="legacy">
              <Route path="" element={<SupportLegacy />} />
              <Route path="add" element={<SupportLegacyAdd />} />
              <Route path="controlpanel">
                <Route path=":serialNumber" element={<LegacyControlPanel />} />
              </Route>
              <Route path=":serialNumber">
                <Route path="" element={<SupportLegacy />} />
                <Route path="add" element={<SupportLegacyAdd />} />
                <Route path="edit/:id" element={<SupportLegacyEdit />} />
              </Route>
            </Route>
            <Route path="guarda-volumes">
              <Route path="" element={<SupportSelfStorage />} />
              <Route path="add" element={<SupportSelfStorageAdd />} />
              <Route path=":serialNumber">
                <Route path="" element={<SupportSelfStorage />} />
                <Route path="add" element={<SupportSelfStorageAdd />} />
                <Route path="edit/:id" element={<SupportSelfStorageEdit />} />
              </Route>
            </Route>
          </Route>
          {/* Template Modules Sets Routes */}
          <Route path="template">
            <Route path="modules">
              <Route path="" element={<TemplateModules />} />
              <Route path="add" element={<TemplateModulesAdd />} />
              <Route path="edit">
                <Route path=":data" element={<TemplateModulesEdit />} />
              </Route>
            </Route>
            <Route path="set">
              <Route path="" element={<TemplateSet />} />
              <Route path="add" element={<TemplateSetAdd />} />
              <Route path="edit">
                <Route path=":data" element={<TemplateSetEdit />} />
              </Route>
            </Route>
          </Route>
          {/* Guarda Volumes Routes */}
          <Route path="guarda-volumes">
            <Route path="admins">
              <Route path="" element={<GuardaVolumesAdmins />} />
              <Route path="add" element={<GuardaVolumesAdminsAdd />} />
              <Route path=":adminId" element={<GuardaVolumesAdminsEdit />} />
            </Route>
            <Route path="billing">
              <Route path="" element={<GuardaVolumesBilling />} />
            </Route>
            <Route path="control-panel">
              <Route path="" element={<GuardaVolumesControlPanel />} />
              <Route
                path=":serialNumber"
                element={<GuardaVolumesControlPanel />}
              />
            </Route>
            <Route path="locals">
              <Route path="" element={<GuardaVolumesLocals />} />
              <Route path="add" element={<GuardaVolumesLocalsAdd />} />
              <Route path=":localId" element={<GuardaVolumesLocalsEdit />} />
            </Route>
            <Route path="locations">
              <Route path="" element={<GuardaVolumesLocations />} />
            </Route>
            <Route path="modulockers">
              <Route path="" element={<GuardaVolumesModulockers />} />
              <Route path="add" element={<GuardaVolumesModulockersAdd />} />
              <Route
                path=":modulockerId"
                element={<GuardaVolumesModulockersEdit />}
              />
            </Route>
            <Route path="operations">
              <Route path="" element={<GuardaVolumesOperations />} />
              <Route path="add" element={<GuardaVolumesOperationsAdd />} />
              <Route
                path=":operationId"
                element={<GuardaVolumesOperationsEdit />}
              />
            </Route>
            <Route path="owners">
              <Route path="" element={<GuardaVolumesOwners />} />
              <Route path="add" element={<GuardaVolumesOwnersAdd />} />
              <Route path=":ownerId" element={<GuardaVolumesOwnersEdit />} />
            </Route>
            <Route path="payments">
              <Route path="" element={<GuardaVolumesPayments />} />
            </Route>
          </Route>
          {/* Guarda-Volumes Off Routes */}
          <Route path="gvoffline">
            <Route
              path="modulocker-gvoff"
              element={<SelfStorageOffModulockers />}
            />
            <Route path="event-gvoff" element={<SelfStorageOffEvents />} />
          </Route>
          {/* Financial Routes */}
          <Route path="financial">
            <Route path="contracts">
              <Route path="" element={<FinancialContracts />} />
              <Route path="add" element={<FinancialAddContract />} />
              <Route path=":contractId" element={<FinancialEditContract />} />
            </Route>
            <Route path="invoices">
              <Route path=":contractId" element={<FinancialInvoices />} />
            </Route>
            <Route path="invoice-payer">
              <Route path="" element={<FinancialInvoicePayers />} />
              <Route path="add" element={<FinancialAddInvoicePayer />} />
              <Route
                path=":invoicePayerId"
                element={<FinancialEditInvoicePayer />}
              />
            </Route>
            <Route path="contract-owner">
              <Route path="" element={<FinancialContractOwners />} />
              <Route path="add" element={<FinancialAddContractOwner />} />
              <Route
                path=":contractOwnerId"
                element={<FinancialEditContractOwner />}
              />
            </Route>
            <Route path="pending-leases">
              <Route path="" element={<FinancialPendingLeases />} />
            </Route>
          </Route>
          {/* Root Route */}
          <Route path="/">
            <Route path="" element={RootComponent} />
            <Route path="home" element={RootComponent} />
          </Route>
          <Route path="*" element={NotFoundComponent} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}

export default Router
