export * from './lib/core/core';

// Register every Material Web custom element used by the library. This must be
// a real import (not just per-component bare imports): the production esbuild
// optimizer tree-shakes @material/web's decorator-based `customElements.define`
// when it is only reached via unused bare imports, leaving <md-*> elements
// un-upgraded app-wide. See material-web.ts for the mechanism.
import './lib/material/material-web';

// ── israel-ui utilities ──

// Sprint 022 — Signal debounce utilities
export * from './lib/utils/signal-debounce';

// ── israel-ui components ──

// Sprint 001
// Button/Input/Chip moram nos pontos de entrada secundários 'ng-m3/button',
// 'ng-m3/input' e 'ng-m3/chip' (fonte única); reexportados aqui para quem já
// importa só 'ng-m3'.
export * from 'ng-m3/button';
export * from 'ng-m3/input';
export * from './lib/components/card/card.component';
export * from './lib/components/dialog/dialog.component';
export * from 'ng-m3/chip';
export * from './lib/components/divider/divider.component';

// Sprint 002 — Selection
export * from './lib/components/checkbox/checkbox.component';
export * from './lib/components/radio/radio.component';
export * from './lib/components/radio-group/radio-group.component';
export * from './lib/components/switch/switch.component';

// Sprint 002 — Actions
export * from './lib/components/icon-button/icon-button.component';
export * from './lib/components/fab/fab.component';

// Sprint 002 — Feedback
export * from './lib/components/progress/progress.component';

// Sprint 002 — Navigation & Data
export * from './lib/components/select/select.component';
export * from './lib/components/menu/menu.component';
export * from './lib/components/list/list.component';
export * from './lib/components/list/list-item.component';
export * from './lib/components/tabs/tabs.component';
export * from './lib/components/slider/slider.component';

// Sprint 002 — Utilities
export * from './lib/components/elevation/elevation.component';
export * from './lib/components/ripple/ripple.component';
export * from './lib/components/focus-ring/focus-ring.component';

// Sprint 002 — Wave 3: Navigation & Structure
export * from './lib/components/top-app-bar/top-app-bar.component';
export * from './lib/components/nav-rail/nav-rail.component';
export * from './lib/components/badge/badge.component';
export * from './lib/components/snackbar/snackbar.component';
export * from './lib/components/snackbar/snackbar.service';

// Sprint 002 — Wave 4: Tooltip, Bottom Sheet, Navigation Drawer
export * from './lib/components/tooltip/tooltip.directive';
export * from './lib/components/bottom-sheet/bottom-sheet.component';
export * from './lib/components/nav-drawer/nav-drawer.component';

// Tokens
export * from './lib/tokens/theme.tokens';
export * from './lib/tokens/expressive.tokens';

// M3 Expressive — flag-gated variant demo (Sprint 055)
export * from './lib/components/expressive-showcase/expressive-showcase.component';

// Sprint 003 — Notification System
export * from './lib/components/notification/notification.service';
export * from './lib/components/notification/notification-container.component';

// Sprint 003 — Theme Service
export * from './lib/services/theme.service';

// Data Table — mora no ponto de entrada secundário 'ng-m3/data-table'
export * from 'ng-m3/data-table';

// Sprint 004 — Search Autocomplete
export * from './lib/components/search/search.component';

// Sprint 004 — Empty State
export * from './lib/components/empty-state/empty-state.component';

// Sprint 004 — Keyboard Shortcuts
export * from './lib/components/keyboard-shortcuts/keyboard-shortcut.service';
export * from './lib/components/keyboard-shortcuts/shortcut-help-overlay.component';

// Sprint 005 — Chart Components (pure SVG, no external deps)
export * from './lib/components/charts/index';
export * from './lib/components/export/export.service';
export * from './lib/components/export/export-toolbar.component';
export * from './lib/components/voice/voice-command.service';
export * from './lib/components/voice/voice-widget.component';

// Sprint 006 — Form Builder
export * from './lib/components/form-builder/form-field.model';
export * from './lib/components/form-builder/form-builder.component';

// Sprint 007 — Night Shift 2026-03-04
export * from './lib/components/avatar/avatar.component';
export * from './lib/components/tag-input/tag-input.component';
// Mora no ponto de entrada secundário 'ng-m3/stepper'
export * from 'ng-m3/stepper';
export * from './lib/components/timeline/timeline.component';
export * from './lib/components/date-picker/date-picker.component';
export * from './lib/components/color-picker/color-picker.component';

// Sprint 008 — Night Shift 2026-03-05
export * from './lib/components/data-table-v2/data-table-v2.component';
export * from './lib/components/widget-container/widget-container.component';

// Sprint 009 — Night Shift 2026-03-05
export * from './lib/components/resource-data-table/resource-data-table.component';
export * from './lib/components/filter-bar/filter-bar.component';

// Sprint 010 — Night Shift 2026-03-06
export * from './lib/components/property-card/property-card.component';

// Sprint 011 — Night Shift 2026-03-07
export * from './lib/components/property-detail/property-detail.component';
export * from './lib/services/property-resource.service';

// Sprint 012 — Night Shift 2026-03-08
export * from './lib/components/property-filter/property-filter.component';
export * from './lib/services/favourites.service';

// Sprint 013 — Night Shift 2026-03-09
// PropertyMapComponent NÃO é exportado aqui: mora no entry point secundário
// 'ng-m3/map' para quem não usa mapa não carregar leaflet.
export * from './lib/components/property-comparison/property-comparison.component';
export * from './lib/components/paginator/paginator.component';

// Sprint 014 — Night Shift 2026-03-10
export * from './lib/components/property-booking/property-booking.component';

// Sprint 015 — Night Shift 2026-03-10
export * from './lib/services/auth.service';
export * from './lib/components/auth-login/auth-login.component';
export * from './lib/components/auth-login-signal-form/auth-login-signal-form.component';
export * from './lib/components/auth-register/auth-register.component';
export * from './lib/components/auth-register-signal-form/auth-register-signal-form.component';
export * from './lib/components/maintenance-request-signal-form/maintenance-request-signal-form.component';
export * from './lib/components/lease-agreement-signal-form/lease-agreement-signal-form.component';
export * from './lib/components/property-booking-signal-form/property-booking-signal-form.component';
export * from './lib/guards/auth.guard';

// Sprint 016 — Night Shift 2026-03-11
export * from './lib/components/user-profile/user-profile.component';
export * from './lib/components/my-bookings/my-bookings.component';
export * from './lib/components/my-favourites/my-favourites.component';

// Sprint 017 — Night Shift 2026-03-11
export * from './lib/components/add-property/add-property.component';
export * from './lib/components/manage-listings/manage-listings.component';

// Sprint 018 — Night Shift 2026-03-12
export * from './lib/components/messaging/messaging.types';
export * from './lib/components/messaging/messaging.service';
export * from './lib/components/messaging/message-thread.component';
export * from './lib/components/messaging/message-list.component';
export * from './lib/components/notification-bell/notification-bell.types';
export * from './lib/components/notification-bell/notification-bell.service';
export * from './lib/components/notification-bell/notification-bell.component';

// Sprint 019 — Night Shift 2026-03-13
export * from './lib/components/global-search/property-search.service';
export * from './lib/components/global-search/global-search.component';
export * from './lib/components/reviews/reviews.types';
export * from './lib/components/reviews/rating-display.component';
export * from './lib/components/reviews/review-card.component';
export * from './lib/components/reviews/property-reviews.component';

// Sprint 020 — Night Shift 2026-03-14
export * from './lib/components/payment/payment.types';
// Onda 9b (NG-06): `PaymentSummaryCardComponent` was folded into `<iu-payment>`
// as its `summary` kind (see PaymentComponent / PaymentKind) — the barrel
// shrinks. `BookingPaymentSummary`/`PaymentSubmitEvent` stay exported from
// `payment.types`.
// Onda 9b (NG-06): `BookingConfirmationComponent` was folded into `<iu-payment>`
// as its `confirmation` kind (see PaymentComponent / PaymentKind) — the barrel
// shrinks. `BookingConfirmationData` stays exported from `payment.types`.
// Onda 9b — payment módulo profundo (NG-05, gated by PAYMENT_V2). Additive:
// the new unified <iu-payment> lands alongside the siblings; the interface
// shrinks (wrappers removed) only in NG-06.
export {
  PaymentComponent,
  type PaymentIntentKind,
  type PaymentState,
  type PaymentValidationError,
} from './lib/components/payment/payment.component';
export * from './lib/components/landlord-analytics/landlord-analytics.types';
export * from './lib/components/landlord-analytics/occupancy-chart.component';
export * from './lib/components/landlord-analytics/revenue-widget.component';
export * from './lib/components/landlord-analytics/listing-stats-card.component';

// Sprint 021 — Night Shift 2026-03-15
export * from './lib/components/admin-panel/admin-panel.types';
export * from './lib/components/admin-panel/admin-panel.component';
export * from './lib/services/i18n.service';
export * from './lib/components/locale-switcher/locale-switcher.component';

// Sprint 023 — Night Shift 2026-03-17
export * from './lib/components/error-pages/not-found-page.component';
export * from './lib/components/error-pages/error-page.component';
export * from './lib/services/http-error/http-error.service';
export * from './lib/services/http-error/http-error.interceptor';
export * from './lib/services/http-error/global-error-handler';

// Sprint 024 — Night Shift 2026-03-18
export * from './lib/services/web-vitals.service';
export * from './lib/components/web-vitals/web-vitals-widget.component';
export * from './lib/utils/signal-form';

// Sprint 027 — Night Shift 2026-03-22
export * from './lib/services/resource.service';
export { PropertyAvailabilityComponent } from './lib/components/property-availability/property-availability.component';

// Sprint 028 — Night Shift 2026-03-23
export * from './lib/services/availability-resource.service';
export * from './lib/components/booking-checkout/booking-checkout.component';
export * from './lib/components/booking-checkout-signal-form/booking-checkout-signal-form.component';

// Sprint 029 — Night Shift 2026-03-24
export { PaymentService } from './lib/services/payment.service';
export type { PaymentIntent, PaymentResult, ProcessPaymentOptions, PaymentStatus } from './lib/services/payment.service';
// Onda 9b (NG-06): `PaymentGatewayDemoComponent` — a dev harness for the mock
// gateway, superseded by the gated `/payment-showcase` proof page — was retired
// to `archive/payment-gateway-demo/` (moved, not deleted) and dropped from the
// barrel. The live money-move seam is `IU_PAYMENT_GATEWAY` inside <iu-payment>.

// Sprint 030 — Night Shift 2026-03-25
export { InvoiceService } from './lib/services/invoice.service';
export type { Invoice, InvoiceLineItem } from './lib/services/invoice.service';
// Onda 9b (NG-06): `PaymentReceiptComponent` was folded into `<iu-payment>` as
// its `receipt` kind (see PaymentComponent / PaymentKind) — the barrel shrinks.
export { RevenueAnalyticsService } from './lib/services/revenue-analytics.service';
export type { MonthlyRevenue, PropertyRevenueSummary, RevenueKPIs, LandlordAnalytics } from './lib/services/revenue-analytics.service';
export { LandlordRevenueComponent } from './lib/components/landlord-analytics/landlord-revenue.component';
export { oneOf, createSelectField } from './lib/utils/signal-form';
export type { UnionOption, SignalUnionFieldConfig, SignalUnionField } from './lib/utils/signal-form';

// Sprint 033 — Night Shift 2026-03-28
export { TenantDashboardService } from './lib/services/tenant-dashboard.service';
export type { TenantDashboard, TenantKPIs, TenantPayment, TenantBooking, TenantFavouriteProperty, TenantSpendingPoint } from './lib/services/tenant-dashboard.service';
export { TenantDashboardComponent } from './lib/components/tenant-dashboard/tenant-dashboard.component';

// Sprint 034 — Night Shift 2026-03-29
export { MaintenanceRequestService } from './lib/services/maintenance-request.service';
export type { MaintenanceRequest, MaintenanceStatus, MaintenancePriority, MaintenanceCategory, CreateMaintenanceRequestPayload, UpdateMaintenanceStatusPayload } from './lib/services/maintenance-request.service';
export { MaintenanceRequestFormComponent } from './lib/components/maintenance-request/maintenance-request-form.component';
export { MaintenanceRequestListComponent } from './lib/components/maintenance-request/maintenance-request-list.component';
export { DocumentUploadComponent } from './lib/components/document-upload/document-upload.component';
export type { UploadFile, FileValidationOptions, FileValidationResult } from './lib/utils/file-validators';
export { validateFile, createUploadFile, formatFileSize, getExtension, fileIcon } from './lib/utils/file-validators';
export { getError, debouncedSignal, reloadValidation, createDebouncedField } from './lib/utils/signal-form';

// Sprint 035 — Night Shift 2026-03-30
export { LeaseAgreementService } from './lib/services/lease-agreement.service';
export type { LeaseAgreement, LeaseStatus, LeaseType, LeaseDocument, CreateLeasePayload } from './lib/services/lease-agreement.service';
export { LeaseAgreementFormComponent } from './lib/components/lease-agreement/lease-agreement-form.component';
export { LeaseAgreementViewerComponent } from './lib/components/lease-agreement/lease-agreement-viewer.component';
export { TenantApplicationService } from './lib/services/tenant-application.service';
export type { TenantApplication, ApplicationStatus, EmploymentType, TenantReference, CreateApplicationPayload } from './lib/services/tenant-application.service';
export { TenantApplicationFormComponent } from './lib/components/tenant-application/tenant-application-form.component';
export { TenantApplicationSignalFormComponent } from './lib/components/tenant-application-signal-form/tenant-application-signal-form.component';
export type { TenantApplicationModel } from './lib/components/tenant-application-signal-form/tenant-application-signal-form.component';
export { ApplicationStatusComponent } from './lib/components/tenant-application/application-status.component';
export { MaintenanceNotificationHandler } from './lib/services/maintenance-notification.handler';

// Sprint 037 — Night Shift 2026-04-01
export { RentPaymentPortalService } from './lib/services/rent-payment-portal.service';
export type { RentPayment, RentPaymentStatus, CreatePaymentPayload } from './lib/services/rent-payment-portal.service';
export { RentPaymentPortalComponent } from './lib/components/rent-payment-portal/rent-payment-portal.component';
export { PropertyInspectionService } from './lib/services/property-inspection.service';
export type { InspectionReport, InspectionType, InspectionStatus, RoomCondition, InspectionRoom, CreateInspectionPayload } from './lib/services/property-inspection.service';
export { PropertyInspectionComponent } from './lib/components/property-inspection/property-inspection.component';
export { DocumentVaultService } from './lib/services/document-vault.service';
export type { VaultDocument, VaultDocumentCategory, AddDocumentPayload } from './lib/services/document-vault.service';
export { DocumentVaultComponent } from './lib/components/document-vault/document-vault.component';

// Sprint 036 — Night Shift 2026-03-31
export { SignatureStateService } from './lib/services/signature-state.service';
export type { SigningState, SignerRole, SignatureEntry, SigningFlowState } from './lib/services/signature-state.service';
export { SignaturePadComponent } from './lib/components/e-signature/signature-pad.component';
export { LeaseSigningFlowComponent } from './lib/components/e-signature/lease-signing-flow.component';
export { ApplicationPipelineService } from './lib/services/application-pipeline.service';
export type { KanbanColumn, PipelineColumns } from './lib/services/application-pipeline.service';
export { ApplicationKanbanComponent } from './lib/components/application-pipeline/application-kanban.component';
export { NotificationCenterService } from './lib/services/notification-center.service';
export type { ExtendedCategory, CategoryFilter } from './lib/services/notification-center.service';
export { NotificationCenterComponent } from './lib/components/notification-center/notification-center.component';

// Sprint 038 — Night Shift 2026-04-02
export { ViewingSchedulerService } from './lib/services/viewing-scheduler.service';
export type { ViewingSlot, ViewingStatus, ViewingType, RequestViewingPayload } from './lib/services/viewing-scheduler.service';
export { ViewingSchedulerComponent } from './lib/components/viewing-scheduler/viewing-scheduler.component';
export { LeaseRenewalService } from './lib/services/lease-renewal.service';
export type { LeaseRenewal, RenewalStatus, SendRenewalOfferPayload } from './lib/services/lease-renewal.service';
export { LeaseRenewalComponent } from './lib/components/lease-renewal/lease-renewal.component';
export { RentArrearsService } from './lib/services/rent-arrears.service';
export type { ArrearsRecord, ArrearsStatus } from './lib/services/rent-arrears.service';
export { RentArrearsComponent } from './lib/components/rent-arrears/rent-arrears.component';

// Sprint 039 — Night Shift 2026-04-03
export { UtilityBillsService } from './lib/services/utility-bills.service';
export type { UtilityBill, UtilityType, BillStatus, BillPayer, AddBillPayload } from './lib/services/utility-bills.service';
export { UtilityBillsComponent } from './lib/components/utility-bills/utility-bills.component';
export { PortfolioOverviewService } from './lib/services/portfolio-overview.service';
export type { PortfolioProperty, PortfolioKPIs, MonthlySnapshot } from './lib/services/portfolio-overview.service';
export { PortfolioOverviewComponent } from './lib/components/portfolio-overview/portfolio-overview.component';
export { NotificationPreferencesService } from './lib/services/notification-preferences.service';
export type { NotificationPreference, NotificationChannel, NotificationCategory } from './lib/services/notification-preferences.service';
export { NotificationPreferencesComponent } from './lib/components/notification-preferences/notification-preferences.component';

// Sprint 040 — Night Shift 2026-04-30
export { YieldCalculatorComponent } from './lib/components/yield-calculator/yield-calculator.component';
export { MoveInChecklistService } from './lib/services/move-in-checklist.service';
export type { MoveInTask, MoveInCategory } from './lib/services/move-in-checklist.service';
export { MoveInChecklistComponent } from './lib/components/move-in-checklist/move-in-checklist.component';

// Sprint 041 — Night Shift 2026-05-01
export { DepositReturnService } from './lib/services/deposit-return.service';
export type { DamageItem, DamageCategory } from './lib/services/deposit-return.service';
export { DepositReturnEstimatorComponent } from './lib/components/deposit-return-estimator/deposit-return-estimator.component';
export { RentReceiptService, isValidNIF } from './lib/services/rent-receipt.service';
export type { RentReceipt, RentReceiptInput } from './lib/services/rent-receipt.service';
export { RentReceiptGeneratorComponent } from './lib/components/rent-receipt-generator/rent-receipt-generator.component';
export { LandlordCommunicationTemplatesService } from './lib/services/landlord-communication-templates.service';
export type { CommunicationTemplate, TemplateCategory, CommunicationVars } from './lib/services/landlord-communication-templates.service';

// Sprint 042 — Night Shift 2026-05-02
export { CommunicationCenterStateService } from './lib/services/communication-center-state.service';
export type { CommunicationHistoryEntry } from './lib/services/communication-center-state.service';
export { CommunicationCenterComponent } from './lib/components/communication-center/communication-center.component';
export { TaxStatementService } from './lib/services/tax-statement.service';
export type { DeductibleExpense, DeductibleExpenseCategory, RentEntry } from './lib/services/tax-statement.service';
export { TaxStatementGeneratorComponent } from './lib/components/tax-statement-generator/tax-statement-generator.component';
export { InsuranceTrackerService } from './lib/services/insurance-tracker.service';
export type { InsurancePolicy, InsuranceType } from './lib/services/insurance-tracker.service';

// Sprint 043 — Night Shift 2026-05-03
export { InsuranceTrackerComponent } from './lib/components/insurance-tracker/insurance-tracker.component';
export { RentEscalationService, PT_RENT_ESCALATION_COEFICIENTS } from './lib/services/rent-escalation.service';
export type { EscalationRow } from './lib/services/rent-escalation.service';
export { RentEscalationCalculatorComponent } from './lib/components/rent-escalation-calculator/rent-escalation-calculator.component';
export {
  IMICalculatorService,
  PT_IMI_TAXAS_MUNICIPAIS,
  PT_IMI_TAXA_DEFAULT,
} from './lib/services/imi-calculator.service';
export type { IMIPrestacao } from './lib/services/imi-calculator.service';
export { IMICalculatorComponent } from './lib/components/imi-calculator/imi-calculator.component';

// Sprint 044 — Night Shift 2026-05-04
export {
  IRSCategoriaFService,
  PT_IRS_ESCALOES_2026,
  PT_IRS_TAXA_AUTONOMA_CAT_F,
} from './lib/services/irs-categoria-f.service';
export type { IRSCatFRegime, IRSEscalao } from './lib/services/irs-categoria-f.service';
export { IRSCategoriaFCalculatorComponent } from './lib/components/irs-categoria-f-calculator/irs-categoria-f-calculator.component';
export { CreditoHabitacaoService, PT_EURIBOR_DEFAULTS } from './lib/services/credito-habitacao.service';
export type { MortgageIndexante, AmortizationRow } from './lib/services/credito-habitacao.service';
export { CreditoHabitacaoSimulatorComponent } from './lib/components/credito-habitacao-simulator/credito-habitacao-simulator.component';
export {
  EnergyCertificateService,
  PT_ENERGY_CLASS_UPPER_KWH,
  PT_ENERGY_CLASS_ORDER,
  PT_CE_FINE_MIN_EUR,
  PT_CE_FINE_MAX_EUR,
} from './lib/services/energy-certificate.service';
export type { EnergyClass, EnergyPropertyType } from './lib/services/energy-certificate.service';
export { EnergyCertificateCheckerComponent } from './lib/components/energy-certificate-checker/energy-certificate-checker.component';

// Sprint 045 — Dashboard consumer trilogy 2026-05-04/05
export { PortfolioMockService } from './lib/services/portfolio-mock.service';
export type {
  PortfolioProperty as MockPortfolioProperty,
  PropertyType as MockPropertyType,
  EnergyClass as MockEnergyClass,
  IRSRegime as MockIRSRegime,
  LeaseStatus as MockLeaseStatus,
  ComplianceState as MockComplianceState,
  EnergyCertificate as MockEnergyCertificate,
  Insurance as MockInsurance,
  Lease as MockLease,
} from './lib/services/portfolio-mock.service';
export { PortfolioYieldOverviewComponent } from './lib/components/portfolio-yield-overview/portfolio-yield-overview.component';
export { PortfolioFiscalSummaryComponent } from './lib/components/portfolio-fiscal-summary/portfolio-fiscal-summary.component';
export { PortfolioComplianceMatrixComponent } from './lib/components/portfolio-compliance-matrix/portfolio-compliance-matrix.component';
export {
  PortfolioRoundupComponent,
  PORTFOLIO_ROUNDUP_TODAY,
} from './lib/components/portfolio-roundup/portfolio-roundup.component';

// Sprint 047 — Night Shift 2026-05-07
export {
  MaisValiasImobiliariasService,
  PT_MV_TAXA_AUTONOMA,
  PT_MV_QUOTA_RESIDENTE,
  PT_MV_QUOTA_NAO_RESIDENTE,
  PT_MV_COEFICIENTES_2025,
  PT_MV_VALORIZACAO_ANOS_JANELA,
} from './lib/services/mais-valias-imobiliarias.service';
export type {
  MVRegime,
  MVResidencia,
  MVComparacaoLinha,
} from './lib/services/mais-valias-imobiliarias.service';
export { MaisValiasImobiliariasCalculatorComponent } from './lib/components/mais-valias-imobiliarias-calculator/mais-valias-imobiliarias-calculator.component';
export type { RoundupDetailKey } from './lib/components/portfolio-roundup/portfolio-roundup.component';

// Sprint 048 — Night Shift 2026-05-08
export {
  AIMIService,
  PT_AIMI_DEDUCAO_SINGULAR,
  PT_AIMI_DEDUCAO_CONJUNTO,
  PT_AIMI_TAXA_SOCIEDADE,
  PT_AIMI_TAXAS_2026,
} from './lib/services/aimi.service';
export type {
  AIMITitular,
  AIMIPropriedade,
  AIMIEscalao,
  AIMIBreakdownLinha,
} from './lib/services/aimi.service';
export { AIMICalculatorComponent } from './lib/components/aimi-calculator/aimi-calculator.component';
export {
  IMTService,
  PT_IMT_HPP_2026,
  PT_IMT_OUTROS_2026,
  PT_IMT_TAXA_RURAL,
  PT_IMT_JOVEM_LIMITE,
  PT_IS_IMOVEL,
} from './lib/services/imt.service';
export type {
  IMTFinalidade,
  IMTResidencia,
  IMTEscalao,
  IMTBreakdownLinha,
} from './lib/services/imt.service';
export { IMTCalculatorComponent } from './lib/components/imt-calculator/imt-calculator.component';

// Sprint 049 — Night Shift 2026-05-09
export {
  PortfolioTaxLifecycleWidgetComponent,
} from './lib/components/portfolio-tax-lifecycle/portfolio-tax-lifecycle.component';
export type {
  ProjectedSaleInput,
  ProjectedPurchaseInput,
} from './lib/components/portfolio-tax-lifecycle/portfolio-tax-lifecycle.component';

// Sprint 050 — Night Shift 2026-05-10
export { MoveOutChecklistService } from './lib/services/move-out-checklist.service';
export type { MoveOutTask, MoveOutCategory } from './lib/services/move-out-checklist.service';
export { MoveOutChecklistComponent } from './lib/components/move-out-checklist/move-out-checklist.component';
export {
  PropertyInventoryService,
  classifyDelta,
  suggestedDeduction,
} from './lib/services/property-inventory.service';
export type {
  InventoryItem,
  InventoryItemCategory,
  InventoryItemCondition,
  ConditionDeltaSeverity,
  InventoryRoomGroup,
  InventoryDeltaLine,
} from './lib/services/property-inventory.service';
export { InventoryChecklistComponent } from './lib/components/inventory-checklist/inventory-checklist.component';

// Sprint 051 — Night Shift 2026-05-11
export {
  PortfolioLifecycleWidgetComponent,
} from './lib/components/portfolio-lifecycle/portfolio-lifecycle.component';
export type {
  LifecycleStage,
  InventoryDeltaSeverity as PortfolioInventoryDeltaSeverity,
  LifecycleRow,
} from './lib/components/portfolio-lifecycle/portfolio-lifecycle.component';

// Sprint 052 — Night Shift 2026-05-12
export {
  PropertyTransactionCostService,
} from './lib/services/property-transaction-cost.service';
export type {
  TransactionBracketLine,
  TransactionBreakdown,
} from './lib/services/property-transaction-cost.service';
export { PropertyTransactionCostCalculatorComponent } from './lib/components/property-transaction-cost-calculator/property-transaction-cost-calculator.component';

// Sprint 053 — Night Shift 2026-05-13
export {
  AnnualPropertyTaxBurdenService,
} from './lib/services/annual-property-tax-burden.service';
export type {
  PropertyDisposition,
  PropertyBurdenLine,
  DispositionBurdenLine,
  TaxCalendarEvent,
  AnnualBurdenResult,
} from './lib/services/annual-property-tax-burden.service';
export { AnnualPropertyTaxBurdenComponent } from './lib/components/annual-property-tax-burden/annual-property-tax-burden.component';
export {
  SignalFormsPocComponent,
  type SignalFormsInquiry,
} from './lib/components/signal-forms-poc/signal-forms-poc.component';
export {
  SignalFormsListingComponent,
  type SignalFormsListing,
  type ListingType,
} from './lib/components/signal-forms-listing/signal-forms-listing.component';
export {
  SignalFormsRosterComponent,
  type SignalFormsRoster,
  type RosterTenant,
} from './lib/components/signal-forms-roster/signal-forms-roster.component';
export {
  SignalFormsAsyncComponent,
  type SignalFormsAsyncClaim,
} from './lib/components/signal-forms-async/signal-forms-async.component';
