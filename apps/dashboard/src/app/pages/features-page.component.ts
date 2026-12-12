import { Component, signal, inject, computed, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  DataTableComponent,
  DataTableColumn,
  SearchComponent,
  SearchResult,
  EmptyStateComponent,
  LineChartComponent,
  LineChartSeries,
  BarChartComponent,
  BarChartDataPoint,
  DonutChartComponent,
  DonutChartSegment,
  NotificationService,
  ThemeService,
  KeyboardShortcutService,
  ShortcutHelpOverlayComponent,
  DividerComponent,
  ButtonComponent,
  ExportToolbarComponent,
  VoiceWidgetComponent,
  FormBuilderComponent,
  FormField,
  FormSubmitEvent,
  // Sprint 007
  AvatarComponent,
  AvatarGroupComponent,
  TagInputComponent,
  StepperComponent,
  StepperStep,
  StepChangeEvent,
  TimelineComponent,
  TimelineItem,
  DatePickerComponent,
  ColorPickerComponent,
  // Sprint 008
  DataTableV2Component,
  DataTableV2Column,
  DataTableV2BulkAction,
  WidgetContainerComponent,
  WidgetGridComponent,
  // Sprint 010
  PropertyCardComponent,
  PropertyData,
  // Estudo Onda 9c (opção A) — <iu-card> genérico, comparado lado a lado
  CardComponent,
  // Sprint 011
  PropertyDetailComponent,
  PropertyResourceService,
  // Sprint 012
  PropertyFilterComponent,
  PropertyFilterState,
  FavouritesService,
  // Sprint 013
  PropertyComparisonComponent,
  PaginatorComponent,
  PaginatorPageEvent,
  // Sprint 014
  PropertyBookingComponent,
  BookingSubmitEvent,
  // Sprint 015
  AuthLoginComponent,
  AuthRegisterComponent,
  AuthService,
  AuthUser,
  // Sprint 016
  UserProfileComponent,
  UserProfileStats,
  MyBookingsComponent,
  BookingRecord,
  MyFavouritesComponent,
  // Sprint 017
  AddPropertyComponent,
  NewPropertyForm,
  ManageListingsComponent,
  LandlordListing,
  // Sprint 018
  MessageListComponent,
  MessageThreadComponent,
  MessagingService,
  MessageThread,
  NotificationBellComponent,
  NotificationBellService,
  // Sprint 019
  GlobalSearchComponent,
  GlobalSearchSelectEvent,
  GlobalSearchSubmitEvent,
  PropertySearchService,
  PropertyReviewsComponent,
  PropertyReview,
  RatingDisplayComponent,
  // Sprint 020
  PaymentComponent,
  BookingPaymentSummary,
  BookingConfirmationData,
  PaymentSubmitEvent,
  OccupancyChartComponent,
  RevenueWidgetComponent,
  ListingStatsCardComponent,
  OccupancySummary,
  RevenueSummary,
  ListingStats,
  // Sprint 021
  AdminPanelComponent,
  AdminInquiry,
  AdminBooking,
  AdminReview,
  AdminProperty,
  AdminInquiryActionEvent,
  AdminBookingActionEvent,
  AdminReviewActionEvent,
  AdminPropertyActionEvent,
  LocaleSwitcherComponent,
  I18nService,
  // Sprint 023
  NotFoundPageComponent,
  ErrorPageComponent,
  HttpErrorService,
  // Sprint 024
  WebVitalsWidgetComponent,
  // Sprint 027
  PropertyAvailabilityComponent,
  // Sprint 028
  BookingCheckoutComponent,
  AvailabilityResourceService,
  // Sprint 029
  PaymentService,
  // Sprint 030
  LandlordRevenueComponent,
  InvoiceService,
  // Sprint 033
  TenantDashboardComponent,
  // Sprint 034
  MaintenanceRequestFormComponent,
  MaintenanceRequestListComponent,
  DocumentUploadComponent,
  // Sprint 035
  LeaseAgreementFormComponent,
  LeaseAgreementViewerComponent,
  TenantApplicationFormComponent,
  ApplicationStatusComponent,
  // Sprint 036
  SignaturePadComponent,
  LeaseSigningFlowComponent,
  ApplicationKanbanComponent,
  NotificationCenterComponent,
  // Sprint 037
  RentPaymentPortalComponent,
  PropertyInspectionComponent,
  DocumentVaultComponent,
  // Sprint 038
  ViewingSchedulerComponent,
  LeaseRenewalComponent,
  RentArrearsComponent,
  // Sprint 039
  UtilityBillsComponent,
  PortfolioOverviewComponent,
  NotificationPreferencesComponent,
  // Sprint 040
  YieldCalculatorComponent,
  MoveInChecklistComponent,
  // Sprint 045 — Dashboard consumer trilogy
  PortfolioYieldOverviewComponent,
  PortfolioFiscalSummaryComponent,
  PortfolioComplianceMatrixComponent,
  PortfolioRoundupComponent,
  // Sprint 050
  MoveOutChecklistComponent,
  InventoryChecklistComponent,
  // Sprint 049
  PortfolioTaxLifecycleWidgetComponent,
  // Sprint 051
  PortfolioLifecycleWidgetComponent,
  // Sprint 052
  PropertyTransactionCostCalculatorComponent,
  // Sprint 053
  MaisValiasImobiliariasCalculatorComponent,
  AIMICalculatorComponent,
  IMTCalculatorComponent,
  AnnualPropertyTaxBurdenComponent,
  // Sprint 054
  InsuranceTrackerComponent,
  // Sprint 055 — Catalog wiring de tools/calculators standalone órfãos
  IMICalculatorComponent,
  IRSCategoriaFCalculatorComponent,
  CreditoHabitacaoSimulatorComponent,
  RentEscalationCalculatorComponent,
  RentReceiptGeneratorComponent,
  TaxStatementGeneratorComponent,
  DepositReturnEstimatorComponent,
  EnergyCertificateCheckerComponent,
  CommunicationCenterComponent,
  SignalFormsPocComponent,
  SignalFormsListingComponent,
  SignalFormsRosterComponent,
  SignalFormsAsyncComponent,
  AuthRegisterSignalFormComponent,
  TenantApplicationSignalFormComponent,
} from '@israel-ui/core';
import type { PaymentStatus, Invoice } from '@israel-ui/core';
import { PropertyMapComponent, PropertyMapMarker, MOCK_MAP_MARKERS } from '@israel-ui/core/map';
import { FeatureFlags } from '../feature-flags';

// ─── Sample Data ───────────────────────────────────────────────────
interface User {
  id: number;
  name: string;
  role: string;
  status: string;
  joined: string;
}

const SAMPLE_USERS: User[] = [
  { id: 1, name: 'Israel Lucena', role: 'Frontend Dev', status: 'Active', joined: '2024-01' },
  { id: 2, name: 'Luana Silva', role: 'Designer', status: 'Active', joined: '2024-02' },
  { id: 3, name: 'Samuel Lucena', role: 'Backend Dev', status: 'Inactive', joined: '2023-11' },
  { id: 4, name: 'Davi Costa', role: 'Product Manager', status: 'Active', joined: '2024-03' },
  { id: 5, name: 'Eduardo Lucena', role: 'DevOps', status: 'Active', joined: '2023-08' },
  { id: 6, name: 'Wilma Santos', role: 'QA Engineer', status: 'Inactive', joined: '2023-06' },
  { id: 7, name: 'Ana Pereira', role: 'Frontend Dev', status: 'Active', joined: '2024-01' },
  { id: 8, name: 'Carlos Mendes', role: 'Backend Dev', status: 'Active', joined: '2023-12' },
];

const USER_COLUMNS: DataTableColumn<User>[] = [
  { key: 'id', label: '#', width: '60px', align: 'center' },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'joined', label: 'Joined', sortable: true },
];

const SEARCH_DATA: SearchResult[] = [
  { id: '1', label: 'Israel Lucena', subtitle: 'Frontend Developer', icon: 'person' },
  { id: '2', label: 'Angular 19', subtitle: 'Framework', icon: 'code' },
  { id: '3', label: 'Material Design 3', subtitle: 'Design System', icon: 'palette' },
  { id: '4', label: 'TypeScript', subtitle: 'Language', icon: 'terminal' },
  { id: '5', label: 'Dashboard', subtitle: 'Page', icon: 'dashboard' },
  { id: '6', label: 'Settings', subtitle: 'Page', icon: 'settings' },
];

// ─── Component ─────────────────────────────────────────────────────
@Component({
  selector: 'app-features-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardComponent,
    DataTableComponent,
    SearchComponent,
    EmptyStateComponent,
    LineChartComponent,
    BarChartComponent,
    DonutChartComponent,
    ShortcutHelpOverlayComponent,
    DividerComponent,
    ButtonComponent,
    ExportToolbarComponent,
    VoiceWidgetComponent,
    FormBuilderComponent,
    // Sprint 007
    AvatarComponent,
    AvatarGroupComponent,
    TagInputComponent,
    StepperComponent,
    TimelineComponent,
    DatePickerComponent,
    ColorPickerComponent,
    // Sprint 008
    DataTableV2Component,
    WidgetContainerComponent,
    WidgetGridComponent,
    // Sprint 010
    PropertyCardComponent,
    // Sprint 011
    PropertyDetailComponent,
    // Sprint 012
    PropertyFilterComponent,
    // Sprint 013
    PropertyMapComponent,
    PropertyComparisonComponent,
    PaginatorComponent,
    // Sprint 014
    PropertyBookingComponent,
    // Sprint 015
    AuthLoginComponent,
    AuthRegisterComponent,
    // Sprint 016
    UserProfileComponent,
    MyBookingsComponent,
    MyFavouritesComponent,
    // Sprint 017
    AddPropertyComponent,
    ManageListingsComponent,
    // Sprint 018
    MessageListComponent,
    MessageThreadComponent,
    NotificationBellComponent,
    // Sprint 019
    GlobalSearchComponent,
    PropertyReviewsComponent,
    RatingDisplayComponent,
    // Sprint 020
    OccupancyChartComponent,
    RevenueWidgetComponent,
    ListingStatsCardComponent,
    // Sprint 021
    AdminPanelComponent,
    LocaleSwitcherComponent,
    // Sprint 023
    NotFoundPageComponent,
    ErrorPageComponent,
    // Sprint 024
    WebVitalsWidgetComponent,
    // Sprint 027
    PropertyAvailabilityComponent,
    // Sprint 028
    BookingCheckoutComponent,
    // Sprint 029
    PaymentComponent,
    // Sprint 030
    LandlordRevenueComponent,
    // Sprint 033
    TenantDashboardComponent,
    // Sprint 034
    MaintenanceRequestFormComponent,
    MaintenanceRequestListComponent,
    DocumentUploadComponent,
    // Sprint 035
    LeaseAgreementFormComponent,
    LeaseAgreementViewerComponent,
    TenantApplicationFormComponent,
    ApplicationStatusComponent,
    // Sprint 036
    SignaturePadComponent,
    LeaseSigningFlowComponent,
    ApplicationKanbanComponent,
    NotificationCenterComponent,
    // Sprint 037
    RentPaymentPortalComponent,
    PropertyInspectionComponent,
    DocumentVaultComponent,
    // Sprint 038
    ViewingSchedulerComponent,
    LeaseRenewalComponent,
    RentArrearsComponent,
    // Sprint 039
    UtilityBillsComponent,
    PortfolioOverviewComponent,
    NotificationPreferencesComponent,
    // Sprint 040
    YieldCalculatorComponent,
    MoveInChecklistComponent,
    // Sprint 045 — Dashboard consumer trilogy
    PortfolioYieldOverviewComponent,
    PortfolioFiscalSummaryComponent,
    PortfolioComplianceMatrixComponent,
    PortfolioRoundupComponent,
    // Sprint 050
    MoveOutChecklistComponent,
    InventoryChecklistComponent,
    // Sprint 049
    PortfolioTaxLifecycleWidgetComponent,
    // Sprint 051
    PortfolioLifecycleWidgetComponent,
    // Sprint 052
    PropertyTransactionCostCalculatorComponent,
    // Sprint 053
    MaisValiasImobiliariasCalculatorComponent,
    AIMICalculatorComponent,
    IMTCalculatorComponent,
    AnnualPropertyTaxBurdenComponent,
    // Sprint 054
    InsuranceTrackerComponent,
    // Sprint 055 — Catalog wiring de tools/calculators standalone órfãos
    IMICalculatorComponent,
    IRSCategoriaFCalculatorComponent,
    CreditoHabitacaoSimulatorComponent,
    RentEscalationCalculatorComponent,
    RentReceiptGeneratorComponent,
    TaxStatementGeneratorComponent,
    DepositReturnEstimatorComponent,
    EnergyCertificateCheckerComponent,
    CommunicationCenterComponent,
    // Sprint 056 — Signal Forms PoC (Angular 22 GA)
    SignalFormsPocComponent,
    // Sprint 057 — Signal Forms cross-field (Angular 22)
    SignalFormsListingComponent,
    // Sprint 058 — Signal Forms dynamic arrays (Angular 22)
    SignalFormsRosterComponent,
    // Sprint 059 — Signal Forms async validation (Angular 22)
    SignalFormsAsyncComponent,
    // Sprint 060 — Signal Forms migration #1: real product form (auth-register)
    AuthRegisterSignalFormComponent,
    // Sprint 061 — Signal Forms migration #2: real product form (tenant-application)
    TenantApplicationSignalFormComponent,
  ],
  template: `
    <div class="features-layout" [class.has-toc]="flags.FEATURES_PAGE_TOC">

      @if (flags.FEATURES_PAGE_TOC) {
        <aside class="features-toc" aria-label="Page sections">
          <h3 class="toc-title">On this page</h3>
          <ul class="toc-list">
            @for (item of tocItems(); track item.id) {
              <li>
                <button type="button" class="toc-link" (click)="scrollToSection(item.id)">
                  {{ item.label }}
                </button>
              </li>
            }
          </ul>
        </aside>
      }

    <div class="features-catalog">

      <h1>Feature Showcase</h1>
      <p class="subtitle">Todos os novos componentes — clica no menu lateral para navegar</p>

      <iu-divider></iu-divider>

      <!-- ═══ DATA TABLE ═══ -->
      <section id="feat-data-table">
        <h2>Data Table</h2>
        <p class="desc">Sorting tri-state por coluna, filtro full-text e paginação com Signals.</p>
        <div class="demo-block">
          <iu-data-table
            [columns]="userColumns"
            [data]="users"
            [pageSize]="5"
            [filterable]="true"
          ></iu-data-table>
        </div>
      </section>

      <iu-divider></iu-divider>

      <!-- ═══ SEARCH ═══ -->
      <section id="feat-search">
        <h2>Search — Autocomplete</h2>
        <p class="desc">Debounce 300ms, navegação com teclado ↑↓ Enter Esc, highlight nos resultados.</p>
        <div class="demo-block" style="max-width: 480px;">
          <iu-search
            placeholder="Pesquisa componentes, páginas..."
            [results]="searchResults()"
            [loading]="searchLoading()"
            (search)="onSearch($event)"
            (select)="onSearchSelect($event)"
          ></iu-search>
          @if (lastSelected()) {
            <p style="margin-top: 12px; color: var(--md-sys-color-primary)">
              ✅ Seleccionado: <strong>{{ lastSelected() }}</strong>
            </p>
          }
        </div>
      </section>

      <iu-divider></iu-divider>

      <!-- ═══ CHARTS ═══ -->
      <section id="feat-charts">
        <h2>Charts — SVG puro</h2>
        <p class="desc">Line, Bar e Donut charts sem dependências externas. Tooltips, hover e legendas.</p>

        <div class="charts-grid">
          <div class="chart-card">
            <h3>Line Chart</h3>
            <iu-line-chart
              [series]="lineSeries"
              [height]="200"
            ></iu-line-chart>
          </div>
          <div class="chart-card">
            <h3>Bar Chart</h3>
            <iu-bar-chart
              [data]="barData"
              [height]="200"
            ></iu-bar-chart>
          </div>
          <div class="chart-card">
            <h3>Donut Chart</h3>
            <iu-donut-chart
              [segments]="donutData"
              [size]="200"
            ></iu-donut-chart>
          </div>
        </div>
      </section>

      <iu-divider></iu-divider>

      <!-- ═══ EMPTY STATES ═══ -->
      <section id="feat-empty-states">
        <h2>Empty States</h2>
        <p class="desc">Componente reutilizável com 3 tamanhos, ícone, título, descrição e CTA.</p>

        <div class="empty-grid">
          <iu-empty-state
            icon="inbox"
            title="Inbox vazio"
            description="Sem mensagens por agora. Começa uma conversa!"
            actionLabel="Escrever"
            size="small"
          ></iu-empty-state>

          <iu-empty-state
            icon="search_off"
            title="Sem resultados"
            description="Tenta alterar os filtros de pesquisa."
            actionLabel="Limpar filtros"
            size="medium"
          ></iu-empty-state>

          <iu-empty-state
            icon="cloud_off"
            title="Sem ligação"
            description="Verifica a tua ligação à internet e tenta de novo."
            actionLabel="Tentar de novo"
            size="large"
          ></iu-empty-state>
        </div>
      </section>

      <iu-divider></iu-divider>

      <!-- ═══ NOTIFICATIONS ═══ -->
      <section id="feat-notifications">
        <h2>Notification System</h2>
        <p class="desc">Toast/snackbar com queue management, 4 tipos e duração configurável.</p>

        <div class="demo-block">
          <div class="row">
            <iu-button variant="primary" label="Info" icon="info" (clicked)="notify('info')"></iu-button>
            <iu-button variant="secondary" label="Success" icon="check_circle" (clicked)="notify('success')"></iu-button>
            <iu-button variant="outlined" label="Warning" icon="warning" (clicked)="notify('warning')"></iu-button>
            <iu-button variant="danger" label="Error" icon="error" (clicked)="notify('error')"></iu-button>
          </div>
        </div>
      </section>

      <iu-divider></iu-divider>

      <!-- ═══ KEYBOARD SHORTCUTS ═══ -->
      <section id="feat-keyboard">
        <h2>Keyboard Shortcuts</h2>
        <p class="desc">Sistema global de atalhos com overlay de ajuda. Pressiona <kbd>?</kbd> para ver todos.</p>

        <div class="demo-block">
          <div class="shortcuts-list">
            <div class="shortcut-row"><kbd>?</kbd> <span>Mostrar ajuda</span></div>
            <div class="shortcut-row"><kbd>G</kbd> + <kbd>D</kbd> <span>Ir para Dashboard</span></div>
            <div class="shortcut-row"><kbd>G</kbd> + <kbd>C</kbd> <span>Ir para Components</span></div>
            <div class="shortcut-row"><kbd>G</kbd> + <kbd>S</kbd> <span>Ir para Settings</span></div>
            <div class="shortcut-row"><kbd>Ctrl</kbd> + <kbd>K</kbd> <span>Abrir pesquisa</span></div>
          </div>
          <iu-button variant="outlined" label="Abrir overlay de atalhos" icon="keyboard" (clicked)="openShortcuts()"></iu-button>
        </div>
      </section>

      <iu-divider></iu-divider>

      <!-- ═══ THEME SWITCHER ═══ -->
      <section id="feat-theme">
        <h2>Theme Switcher</h2>
        <p class="desc">Troca dinâmica entre light/dark/custom com ThemeService e persistência via localStorage.</p>

        <div class="demo-block">
          <div class="row">
            <iu-button variant="outlined" label="Light" icon="light_mode" (clicked)="setTheme('light')"></iu-button>
            <iu-button variant="outlined" label="Dark" icon="dark_mode" (clicked)="setTheme('dark')"></iu-button>
            <iu-button variant="outlined" label="Purple" icon="palette" (clicked)="setTheme('purple')"></iu-button>
            <iu-button variant="outlined" label="Ocean" icon="water" (clicked)="setTheme('ocean')"></iu-button>
          </div>
          <p style="margin-top: 12px; color: var(--md-sys-color-on-surface-variant)">
            Tema activo: <strong>{{ currentTheme() }}</strong>
          </p>
        </div>
      </section>

      <iu-divider></iu-divider>

      <!-- ═══ EXPORT SYSTEM ═══ -->
      <section id="feat-export">
        <h2>Export System</h2>
        <p class="desc">Exporta o dashboard em PDF, PNG, JSON ou CSV — sem dependências externas, apenas APIs nativas do browser.</p>
        <div class="demo-block">
          <iu-export-toolbar filename="israel-ui-dashboard"></iu-export-toolbar>
        </div>
      </section>

      <iu-divider></iu-divider>

      <!-- ═══ VOICE COMMANDS ═══ -->
      <section id="feat-voice">
        <h2>Voice Commands</h2>
        <p class="desc">Controlo por voz via Web Speech API. Funciona em Chrome e Edge. Clica no microfone e fala.</p>
        <div class="demo-block">
          <iu-voice-widget></iu-voice-widget>
        </div>
      </section>

      <iu-divider></iu-divider>

      <!-- ═══ FORM BUILDER ═══ -->
      <section id="feat-form-builder">
        <h2>Form Builder</h2>
        <p class="desc">Schema-driven form builder com validação reactiva, Signals, e M3 design tokens. Suporta text, email, password, textarea, select, radio, checkbox e toggle.</p>
        <div class="demo-block" style="max-width: 560px">
          @if (formResult()) {
            <div class="form-result">
              <span class="material-symbols-outlined" style="color: var(--md-sys-color-primary)">check_circle</span>
              <div>
                <strong>Formulário submetido!</strong>
                <p style="font-size:0.85rem; margin:4px 0 0; color: var(--md-sys-color-on-surface-variant)">
                  Dados: {{ formResult() | json }}
                </p>
              </div>
            </div>
          }
          <iu-form-builder
            [fields]="demoFormFields"
            submitLabel="Criar Conta"
            [showReset]="true"
            (submitted)="onFormSubmit($event)"
          ></iu-form-builder>
        </div>
      </section>

      <!-- Shortcut overlay (global, visível em toda a app) -->
      <iu-shortcut-help-overlay></iu-shortcut-help-overlay>

      <iu-divider></iu-divider>

      <!-- ═══ SPRINT 007 ═══ -->
      @if (flags.AVATAR) {
        <section id="feat-avatar">
          <h2>Avatar</h2>
          <p class="desc">Iniciais, fallback de ícone, estados online/offline e group stack.</p>
          <div class="demo-block">
            <div class="row" style="margin-bottom:24px;">
              <iu-avatar name="Israel Lucena" size="xs"></iu-avatar>
              <iu-avatar name="Luana Silva" size="sm"></iu-avatar>
              <iu-avatar name="Samuel Lucena" size="md"></iu-avatar>
              <iu-avatar name="Davi Costa" size="lg" [online]="true"></iu-avatar>
              <iu-avatar name="Eduardo Lucena" size="xl" [online]="false"></iu-avatar>
            </div>
            <iu-avatar-group [avatars]="avatarGroupItems" [max]="4" size="md"></iu-avatar-group>
          </div>
        </section>
        <iu-divider></iu-divider>
      }

      @if (flags.TAG_INPUT) {
        <section id="feat-tag-input">
          <h2>Tag Input</h2>
          <p class="desc">Chip-style input com autocomplete, backspace para remover, separadores configuráveis.</p>
          <div class="demo-block" style="max-width:480px;">
            <iu-tag-input
              placeholder="Adicionar skill..."
              [suggestions]="techSuggestions"
              helperText="Pressiona Enter ou vírgula para adicionar."
            ></iu-tag-input>
          </div>
        </section>
        <iu-divider></iu-divider>
      }

      @if (flags.STEPPER) {
        <section id="feat-stepper">
          <h2>Stepper</h2>
          <p class="desc">Linear e não-linear, horizontal e vertical, com ícones e passos opcionais.</p>
          <div class="demo-block">
            <iu-stepper
              [steps]="stepperSteps"
              [activeStep]="currentStep()"
              orientation="horizontal"
              mode="linear"
              [showControls]="true"
              (stepChange)="onStepChange($event)"
              (finished)="onStepFinish()"
            ></iu-stepper>
          </div>
        </section>
        <iu-divider></iu-divider>
      }

      @if (flags.TIMELINE) {
        <section id="feat-timeline">
          <h2>Timeline</h2>
          <p class="desc">Vertical e horizontal com ícones, cores, conectores e cards ativos.</p>
          <div class="demo-block">
            <iu-timeline [items]="timelineItems" orientation="vertical" align="start"></iu-timeline>
          </div>
        </section>
        <iu-divider></iu-divider>
      }

      @if (flags.DATE_PICKER) {
        <section id="feat-date-picker">
          <h2>Date Picker</h2>
          <p class="desc">Calendário M3 com seleção simples e range. Navegação por teclado, min/max.</p>
          <div class="demo-block" style="display:flex; gap:32px; flex-wrap:wrap;">
            <div style="min-width:260px;">
              <p style="font-size:12px;font-weight:600;margin-bottom:8px;color:var(--md-sys-color-on-surface-variant)">SINGLE DATE</p>
              <iu-date-picker label="Check-in" mode="single"></iu-date-picker>
            </div>
            <div style="min-width:260px;">
              <p style="font-size:12px;font-weight:600;margin-bottom:8px;color:var(--md-sys-color-on-surface-variant)">DATE RANGE</p>
              <iu-date-picker label="Travel dates" mode="range"></iu-date-picker>
            </div>
          </div>
        </section>
        <iu-divider></iu-divider>
      }

      @if (flags.COLOR_PICKER) {
        <section id="feat-color-picker">
          <h2>Color Picker</h2>
          <p class="desc">Paleta M3, inputs hex/rgb, slider de opacidade e confirmação.</p>
          <div class="demo-block" style="display:flex; gap:32px; flex-wrap:wrap;">
            <iu-color-picker label="Brand color" value="#6750a4" [showOpacity]="true"></iu-color-picker>
            <iu-color-picker label="Accent color" value="#7d5260" [showOpacity]="false"></iu-color-picker>
          </div>
        </section>
      }

      <!-- ═══ DATA TABLE V2 ═══ -->
      @if (flags.DATA_TABLE_V2) {
        <iu-divider></iu-divider>
        <section id="feat-data-table-v2">
          <h2>Data Table v2</h2>
          <p class="desc">Multi-select com checkboxes, bulk actions toolbar, linhas expansíveis, tri-state sort e paginação completa.</p>
          <div class="demo-block">
            <iu-data-table-v2
              [columns]="dtv2Columns"
              [data]="users"
              selectionMode="multi"
              [bulkActions]="dtv2BulkActions"
              [expandable]="true"
              [filterable]="true"
              [pageSize]="5"
            ></iu-data-table-v2>
          </div>
        </section>
      }

      <!-- ═══ WIDGET SYSTEM ═══ -->
      @if (flags.WIDGET_SYSTEM) {
        <iu-divider></iu-divider>
        <section id="feat-widget-system">
          <h2>Widget System</h2>
          <p class="desc">Containers configuráveis com resize, collapse, refresh e close. Compose com iu-widget-grid para layouts responsivos.</p>
          <div class="demo-block">
            <iu-widget-grid [minColWidth]="280" [gap]="16">
              <iu-widget-container widgetId="w-revenue" title="Revenue" subtitle="Last 30 days" icon="payments" [resizable]="true" [collapsible]="true" [refreshable]="true" [elevated]="true">
                <div style="padding:8px 0">
                  <div style="font-size:32px;font-weight:700;color:var(--md-sys-color-primary)">€ 24,980</div>
                  <div style="font-size:13px;color:var(--md-sys-color-on-surface-variant);margin-top:6px">↑ 12.4% vs previous period</div>
                </div>
              </iu-widget-container>
              <iu-widget-container widgetId="w-users" title="Active Users" icon="people" [resizable]="false" [collapsible]="true" [closable]="true" [elevated]="true">
                <div style="padding:8px 0">
                  <div style="font-size:32px;font-weight:700;color:var(--md-sys-color-tertiary)">1,204</div>
                  <div style="font-size:13px;color:var(--md-sys-color-on-surface-variant);margin-top:6px">↑ 3.1% this week</div>
                </div>
              </iu-widget-container>
              <iu-widget-container widgetId="w-listings" title="Listings" icon="home" [resizable]="false" [refreshable]="true" [elevated]="true">
                <div style="padding:8px 0">
                  <div style="font-size:32px;font-weight:700;color:var(--md-sys-color-secondary)">384</div>
                  <div style="font-size:13px;color:var(--md-sys-color-on-surface-variant);margin-top:6px">42 new this month</div>
                </div>
              </iu-widget-container>
            </iu-widget-grid>
          </div>
        </section>
      }

      <!-- ═══ SPRINT 010+011 — PROPERTY LISTING + DETAIL ═══ -->
      @if (flags.PROPERTY_LISTING) {
        <section id="feat-property-listing">
          <h2>🏠 LisboaRent — Property System</h2>
          <p class="desc">
            PropertyCard + PropertyDetail + PropertyResourceService + PropertyFilter + FavouritesService.
            Clica num cartão para abrir a vista de detalhe completa. Usa os filtros para afinar a pesquisa.
            @if (flags.PROPERTY_RESOURCE) {
              <span style="color: var(--md-sys-color-primary); font-weight: 500;">
                &nbsp;— Dados carregados via <code>resource()</code> (Signal-based, httpResource-ready).
              </span>
            }
            @if (flags.FAVOURITES_SERVICE && favourites.hasAny()) {
              <span style="color: var(--md-sys-color-error); font-weight: 500; display:block; margin-top:6px;">
                ❤️ {{ favourites.count() }} favorito{{ favourites.count() === 1 ? '' : 's' }} guardado{{ favourites.count() === 1 ? '' : 's' }} em localStorage
              </span>
            }
          </p>

          @if (selectedProperty()) {
            <!-- ── Detail View ── -->
            <div class="demo-block" style="padding: 0; border-radius: 24px; overflow: hidden;">
              <iu-property-detail
                [property]="selectedProperty()!"
                (closed)="clearSelectedProperty()"
                (contactClick)="onPropertyDetailContact($event)"
                (scheduleClick)="onPropertyDetailSchedule($event)"
                (favouriteToggle)="onPropertyFav($event)"
              />
            </div>
          } @else {
            <!-- ── Filter + Grid Layout ── -->
            <div class="property-layout">

              <!-- Filter Sidebar (Sprint 012) -->
              @if (flags.PROPERTY_FILTER_SIDEBAR) {
                <iu-property-filter
                  [resultCount]="filteredProperties().length"
                  (filterChange)="onFilterChange($event)"
                  (filterReset)="onFilterReset()"
                />
              }

              <!-- Listing Grid -->
              <div class="property-grid-wrap">
                @if (flags.PROPERTY_RESOURCE && propertyResource.properties.isLoading()) {
                  <div class="demo-block" style="text-align: center; padding: 40px; color: var(--md-sys-color-on-surface-variant)">
                    <span class="material-symbols-outlined" style="font-size: 36px; display: block; margin-bottom: 8px; animation: spin 1s linear infinite">autorenew</span>
                    A carregar propriedades...
                  </div>
                } @else if (flags.PROPERTY_RESOURCE && propertyResource.properties.error()) {
                  <div class="demo-block" style="text-align: center; color: var(--md-sys-color-error)">
                    Erro ao carregar propriedades.
                  </div>
                } @else {
                  @if (filteredProperties().length === 0) {
                    <div class="demo-block" style="text-align: center; padding: 48px; color: var(--md-sys-color-on-surface-variant)">
                      <span class="material-symbols-outlined" style="font-size: 48px; display: block; margin-bottom: 12px; opacity: 0.4">search_off</span>
                      <p style="margin: 0; font-size: 15px; font-weight: 500;">Nenhum imóvel corresponde aos filtros</p>
                      <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.7;">Tenta ajustar os critérios de pesquisa</p>
                    </div>
                  } @else {
                    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px">
                      @for (prop of filteredProperties(); track prop.id) {
                        <iu-property-card
                          [property]="prop"
                          (cardClick)="onPropertyClick($event)"
                          (favouriteToggle)="onPropertyFav($event)"
                        />
                      }
                    </div>
                  }
                }
              </div>
            </div>
          }

          <!-- ═══ ESTUDO Onda 9c (opção A, sem push) — <iu-card> vs iu-property-card bespoke ═══ -->
          @if (!selectedProperty() && filteredProperties().length > 0) {
            <div class="demo-block" style="margin-top: 24px; border-top: 1px dashed var(--md-sys-color-outline-variant, #ccc); padding-top: 20px;">
              <h4 style="margin: 0 0 8px;">🔬 Estudo — <code>&lt;iu-card&gt;</code> em vez de <code>iu-property-card</code> bespoke</h4>
              <p class="desc" style="margin: 0 0 12px; font-size: 13px;">
                Mesmo imóvel, duas implementações lado a lado: a bespoke (como já existia) vs. o módulo genérico
                <code>&lt;iu-card kind="action"&gt;</code> (slots <code>media</code>/<code>header</code>/<code>footer</code>). Comparação apenas — a bespoke continua intacta.
              </p>
              <div style="display:flex; gap:20px; flex-wrap:wrap; align-items:flex-start;">
                <div style="width:280px;">
                  <p style="font-size:11px; font-weight:600; text-transform:uppercase; opacity:.6; margin:0 0 6px;">Bespoke — iu-property-card</p>
                  <iu-property-card [property]="filteredProperties()[0]" />
                </div>
                <div style="width:280px;">
                  <p style="font-size:11px; font-weight:600; text-transform:uppercase; opacity:.6; margin:0 0 6px;">Estudo — iu-card</p>
                  <iu-card
                    kind="action"
                    [title]="filteredProperties()[0].title"
                    [subtitle]="filteredProperties()[0].location"
                    [mediaSrc]="filteredProperties()[0].imageUrl || ''"
                    [mediaAlt]="filteredProperties()[0].title"
                    [clickable]="true"
                    (cardClick)="onPropertyClick(filteredProperties()[0])"
                  >
                    <div style="font-size: 16px; font-weight: 700; color: var(--md-sys-color-primary);">
                      {{ filteredProperties()[0].priceMonthly | currency:'EUR':'symbol':'1.0-0' }}<span style="font-size:11px;font-weight:400;"> /mês</span>
                    </div>
                    <div slot="footer" style="display:flex; gap:12px; font-size:12px; color: var(--md-sys-color-on-surface-variant); padding: 0 16px 12px;">
                      <span>{{ filteredProperties()[0].bedrooms }} quartos</span>
                      <span>{{ filteredProperties()[0].areaSqm }} m²</span>
                    </div>
                  </iu-card>
                </div>
              </div>
            </div>
          }
        </section>
      }

      <!-- ═══ SPRINT 013 — PROPERTY MAP ═══ -->
      @if (flags.PROPERTY_MAP) {
        <section id="feat-property-map">
          <h2>🗺️ Property Map</h2>
          <p class="desc">
            Interactive Leaflet map showing LisboaRent properties across Lisboa.
            Click a pin to see a preview popup. Uses OpenStreetMap — no API key needed.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flag: PROPERTY_MAP
            </span>
          </p>
          <div class="demo-block" style="padding: 0; overflow: hidden; border-radius: 16px;">
            <iu-property-map
              [markers]="mapMarkers()"
              [center]="{ lat: 38.72, lng: -9.18, zoom: 11 }"
              [fitBounds]="true"
              (markerClick)="onMapMarkerClick($event)"
            />
          </div>
          @if (lastMapClick()) {
            <p style="margin-top: 10px; font-size: 13px; color: var(--md-sys-color-primary); padding: 8px 16px; background: var(--md-sys-color-primary-container); border-radius: 8px;">
              🏠 Seleccionado: <strong>{{ lastMapClick()!.title }}</strong> — €{{ lastMapClick()!.priceMonthly }}/mês
            </p>
          }
        </section>
      }

      <!-- ═══ SPRINT 013 — PROPERTY COMPARISON ═══ -->
      @if (flags.PROPERTY_COMPARISON) {
        <section id="feat-property-comparison">
          <h2>🔍 Property Comparison</h2>
          <p class="desc">
            Side-by-side comparison of favourited properties. Best value in each row is highlighted.
            @if (flags.FAVOURITES_SERVICE) {
              <span style="color: var(--md-sys-color-primary); font-weight: 500;">
                — Ligado ao FavouritesService ({{ favourites.count() }} guardado{{ favourites.count() === 1 ? '' : 's' }}).
              </span>
            }
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flag: PROPERTY_COMPARISON
            </span>
          </p>
          @if (comparisonProperties().length < 2) {
            <p style="font-size: 13px; color: var(--md-sys-color-on-surface-variant); margin-bottom: 12px;">
              ℹ️ Nenhum favorito suficiente — a mostrar demo com dados de exemplo (primeiros 3 imóveis).
            </p>
          }
          <iu-property-comparison
            [properties]="comparisonProperties()"
            [showRemove]="true"
            (removeProperty)="onRemoveFromComparison($event)"
          />
        </section>
      }

      <!-- ═══ SPRINT 013 — PAGINATOR ═══ -->
      @if (flags.PAGINATOR) {
        <section id="feat-paginator">
          <h2>📄 Paginator</h2>
          <p class="desc">
            M3 page navigation bar with ellipsis and page-size selector.
            Below is a live demo paginating the 6 mock properties (3 per page).
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flag: PAGINATOR
            </span>
          </p>
          <div class="demo-block">
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; margin-bottom: 16px;">
              @for (prop of pagedProperties(); track prop.id) {
                <iu-property-card
                  [property]="prop"
                  (cardClick)="onPropertyClick($event)"
                  (favouriteToggle)="onPropertyFav($event)"
                />
              }
            </div>
            <iu-paginator
              [length]="allProperties().length"
              [pageSize]="paginatorPageSize()"
              [(pageIndex)]="paginatorPage"
              [pageSizeOptions]="[3, 6]"
              (page)="onPaginatorChange($event)"
            />
          </div>
        </section>
      }

      <!-- ── Sprint 014 — Property Booking ──────────────────────── -->
      @if (flags.PROPERTY_BOOKING) {
        <section id="feat-property-booking">
          <h2>📅 Property Booking</h2>
          <p class="desc">
            Modal panel for scheduling visits or sending inquiries. Tabs between
            "Agendar Visita" and "Enviar Mensagem". Shows success confirmation after submit.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flag: PROPERTY_BOOKING
            </span>
          </p>
          <div class="demo-block" style="display: flex; gap: 12px; flex-wrap: wrap;">
            @for (prop of allProperties().slice(0, 3); track prop.id) {
              <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px;">
                <iu-property-card
                  [property]="prop"
                  (cardClick)="openBooking($event)"
                  (favouriteToggle)="onPropertyFav($event)"
                />
                <button
                  style="width: 100%; padding: 8px 16px; border-radius: 100px; border: 1px solid var(--md-sys-color-primary, #6750a4); background: transparent; color: var(--md-sys-color-primary, #6750a4); font-weight: 600; cursor: pointer; font-size: 0.875rem;"
                  (click)="openBooking(prop)"
                >
                  📅 Abrir Formulário de Reserva
                </button>
              </div>
            }
          </div>
          <p style="margin-top: 8px; font-size: 0.875rem; color: var(--md-sys-color-on-surface-variant);">
            Clica em qualquer card ou botão para abrir o painel de reserva.
          </p>
        </section>
      }

      <!-- Booking modal overlay -->
      @if (flags.PROPERTY_BOOKING && bookingProperty()) {
        <iu-property-booking
          [property]="bookingProperty()!"
          (bookingSubmitted)="onBookingSubmit($event)"
          (closed)="closeBooking()"
        />
      }

      <!-- ── Sprint 015 — Auth Module ─────────────────────────────── -->
      @if (flags.AUTH_MODULE) {
        <section id="feat-auth">
          <h2>🔐 Auth Module</h2>
          <p class="desc">
            Signal-based authentication — Login form with validation &amp; loading state,
            Registration form with role selector (Inquilino / Proprietário) and password strength indicator.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flags: AUTH_MODULE, AUTH_GUARDS
            </span>
          </p>
          <div class="demo-block" style="display: flex; gap: 16px; flex-wrap: wrap;">
            <button
              style="padding: 12px 24px; border-radius: 100px; border: none; background: var(--md-sys-color-primary, #6750a4); color: #fff; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: 0.9rem;"
              (click)="openAuthLogin()"
            >
              <span class="material-symbols-outlined" style="font-size: 20px;">login</span>
              Abrir Login
            </button>
            <button
              style="padding: 12px 24px; border-radius: 100px; border: 1px solid var(--md-sys-color-primary, #6750a4); background: transparent; color: var(--md-sys-color-primary, #6750a4); font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: 0.9rem;"
              (click)="openAuthRegister()"
            >
              <span class="material-symbols-outlined" style="font-size: 20px;">person_add</span>
              Abrir Registo
            </button>
          </div>
        </section>
      }

      <!-- ── Sprint 016 — User Profile ──────────────────────────── -->
      @if (flags.USER_PROFILE) {
        <iu-divider></iu-divider>
        <section id="feat-user-profile">
          <h2>👤 User Profile</h2>
          <p class="desc">
            M3 profile card with avatar initials, role badge, stats row, and edit/logout actions.
            Integrates with AuthService — mock user pre-loaded.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flags: USER_PROFILE
            </span>
          </p>
          <div class="demo-block" style="display: flex; gap: 20px; flex-wrap: wrap;">
            <div style="flex: 1; min-width: 320px;">
              <p style="font-size: 12px; font-weight: 600; margin-bottom: 8px; color: var(--md-sys-color-on-surface-variant)">INQUILINO</p>
              <iu-user-profile
                [user]="mockTenant()"
                [stats]="tenantStats()"
                [editable]="true"
                (editProfile)="onEditProfile()"
                (logout)="onProfileLogout()"
              />
            </div>
            <div style="flex: 1; min-width: 320px;">
              <p style="font-size: 12px; font-weight: 600; margin-bottom: 8px; color: var(--md-sys-color-on-surface-variant)">PROPRIETÁRIO</p>
              <iu-user-profile
                [user]="mockLandlord()"
                [stats]="landlordStats()"
                [editable]="false"
              />
            </div>
          </div>
        </section>
      }

      <!-- ── Sprint 016 — My Bookings ────────────────────────────── -->
      @if (flags.MY_BOOKINGS) {
        <iu-divider></iu-divider>
        <section id="feat-my-bookings">
          <h2>📅 As Minhas Reservas</h2>
          <p class="desc">
            Booking history for a logged-in user. Filterable by type (Visitas / Mensagens / Concluídos).
            Status chips with cancel and view actions.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flag: MY_BOOKINGS
            </span>
          </p>
          <div class="demo-block">
            <iu-my-bookings
              [bookings]="mockBookings"
              (cancel)="onCancelBooking($event)"
              (view)="onViewBooking($event)"
            />
          </div>
        </section>
      }

      <!-- ── Sprint 016 — My Favourites ──────────────────────────── -->
      @if (flags.MY_FAVOURITES) {
        <iu-divider></iu-divider>
        <section id="feat-my-favourites">
          <h2>❤️ Os Meus Favoritos</h2>
          <p class="desc">
            Saved properties gallery with sort control, remove action, and empty state.
            Displays the current FavouritesService selection.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flag: MY_FAVOURITES
            </span>
          </p>
          <div class="demo-block">
            <iu-my-favourites
              [properties]="sampleProperties"
              (remove)="onRemoveFav($event)"
              (viewDetail)="onPropertyClick($event)"
            />
          </div>
        </section>
      }

      <!-- ── Sprint 017 — Manage Listings ────────────────────────── -->
      @if (flags.MANAGE_LISTINGS) {
        <iu-divider></iu-divider>
        <section id="feat-manage-listings">
          <h2>🏠 Gerir Imóveis (Proprietário)</h2>
          <p class="desc">
            Landlord dashboard — filterable table with status chips, inquiry/visit counters,
            revenue summary, and inline edit/pause/delete actions.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flags: LANDLORD_MODULE, MANAGE_LISTINGS
            </span>
          </p>
          <div class="demo-block">
            <iu-manage-listings
              [listings]="mockListings"
              (edit)="onEditListing($event)"
              (pause)="onPauseListing($event)"
              (activate)="onActivateListing($event)"
              (delete)="onDeleteListing($event)"
              (addNew)="showAddProperty.set(true)"
            />
          </div>
        </section>
      }

      <!-- ── Sprint 017 — Add Property ───────────────────────────── -->
      @if (flags.ADD_PROPERTY) {
        <iu-divider></iu-divider>
        <section id="feat-add-property">
          <h2>➕ Adicionar Imóvel</h2>
          <p class="desc">
            4-step multi-step form for landlords: Basic Info → Details → Description & Media → Review & Publish.
            Angular Signals throughout, M3 tokens, no external form library.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flags: ADD_PROPERTY, LANDLORD_MODULE
            </span>
          </p>
          @if (!showAddProperty()) {
            <div class="demo-block" style="text-align: center; padding: 32px;">
              <button
                style="padding: 12px 28px; border-radius: 100px; border: none; background: var(--md-sys-color-primary, #6750a4); color: #fff; font-weight: 700; font-size: 1rem; cursor: pointer; display: inline-flex; align-items: center; gap: 10px;"
                (click)="showAddProperty.set(true)"
              >
                <span class="material-symbols-outlined">add_home</span>
                Abrir Formulário
              </button>
            </div>
          } @else {
            <iu-add-property
              (submitted)="onPropertyFormSubmit($event)"
              (cancelled)="showAddProperty.set(false)"
            />
          }
        </section>
      }

      <!-- Auth modal overlay -->
      @if (flags.AUTH_MODULE && authView() === 'login') {
        <div class="iu-auth-overlay" (click)="closeAuth()">
          <div class="iu-auth-panel" (click)="$event.stopPropagation()">
            <iu-auth-login
              (loginSuccess)="onLoginSuccess()"
              (registerRequested)="authView.set('register')"
            />
          </div>
        </div>
      }

      @if (flags.AUTH_MODULE && authView() === 'register') {
        <div class="iu-auth-overlay" (click)="closeAuth()">
          <div class="iu-auth-panel" (click)="$event.stopPropagation()">
            <iu-auth-register
              (registerSuccess)="onRegisterSuccess()"
              (loginRequested)="authView.set('login')"
            />
          </div>
        </div>
      }

      <!-- ── Sprint 018 — Messaging Module ────────────────────────── -->
      @if (flags.MESSAGING_MODULE) {
        <iu-divider></iu-divider>
        <section id="feat-messaging">
          <h2>💬 Mensagens</h2>
          <p class="desc">
            In-app messaging between tenants and landlords. Thread list with unread badges,
            M3 chat bubbles, send/reply with Angular Signals. No RxJS.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flag: MESSAGING_MODULE
            </span>
          </p>
          <div class="demo-block" style="display: grid; grid-template-columns: 340px 1fr; gap: 16px; align-items: start;">
            <iu-message-list
              [threads]="messagingService.threads()"
              (threadSelected)="onThreadSelect($event)"
            />
            @if (activeThread()) {
              <iu-message-thread
                [thread]="activeThread()"
                [showClose]="true"
                (messageSent)="onMessageSend($event)"
                (closed)="messagingService.closeThread()"
              />
            } @else {
              <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:300px;color:var(--md-sys-color-on-surface-variant);gap:12px;">
                <span class="material-symbols-outlined" style="font-size:48px;">forum</span>
                <p style="margin:0;font-size:14px;">Selecione uma conversa para começar</p>
              </div>
            }
          </div>
        </section>
      }

      <!-- ── Sprint 018 — Notification Bell ───────────────────────── -->
      @if (flags.NOTIFICATION_BELL) {
        <iu-divider></iu-divider>
        <section id="feat-notification-bell">
          <h2>🔔 Notification Bell</h2>
          <p class="desc">
            Header notification bell with animated badge, categorised dropdown panel,
            mark-as-read, dismiss, and mark-all-read. Fully Signals-based.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flag: NOTIFICATION_BELL
            </span>
          </p>
          <div class="demo-block" style="display:flex;align-items:center;gap:32px;padding:24px;background:var(--md-sys-color-surface-container);border-radius:12px;">
            <span style="font-size:14px;color:var(--md-sys-color-on-surface-variant);">Clique no sino →</span>
            <iu-notification-bell (notificationClicked)="onNotificationClicked($event)" />
            <span style="font-size:13px;color:var(--md-sys-color-on-surface-variant);">
              Não lidas: {{ notificationService.unreadCount() }}
            </span>
          </div>
        </section>
      }

      <!-- ── Sprint 019 — Global Search ────────────────────────────── -->
      @if (flags.GLOBAL_SEARCH) {
        <iu-divider></iu-divider>
        <section id="feat-global-search">
          <h2>🔍 Global Search</h2>
          <p class="desc">
            AppBar-integrated property search powered by <code>PropertySearchService</code>
            (Angular Signals, no RxJS). Live suggestions dropdown, keyboard navigation
            (↑↓ Enter Escape), property type icons, price and location in each result.
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flag: GLOBAL_SEARCH
            </span>
          </p>
          <!-- Simulated AppBar context -->
          <div style="
            display: flex;
            align-items: center;
            gap: 16px;
            padding: 8px 20px;
            background: var(--md-sys-color-surface);
            border-radius: 12px;
            box-shadow: 0 1px 3px rgba(0,0,0,.12);
            margin-bottom: 16px;
          ">
            <span class="material-symbols-outlined" style="font-size:28px;color:var(--md-sys-color-primary);">location_city</span>
            <span style="font-weight:600;font-size:18px;color:var(--md-sys-color-on-surface);flex:1;">LisboaRent</span>
            <iu-global-search
              placeholder="Pesquisar propriedades…"
              (select)="onGlobalSearchSelect($event)"
              (search)="onGlobalSearchSubmit($event)"
            />
            <span class="material-symbols-outlined" style="font-size:24px;color:var(--md-sys-color-on-surface-variant);">account_circle</span>
          </div>
          <div style="
            padding:12px 16px;
            background:var(--md-sys-color-surface-container);
            border-radius:8px;
            font-size:13px;
            color:var(--md-sys-color-on-surface-variant);
          ">
            <strong>Últimos resultados:</strong> {{ globalSearchLog() }}
            <br>Resultados actuais: {{ searchService.totalCount() }} propriedades
          </div>
        </section>
      }

      <!-- ── Sprint 019 — Reviews Module ───────────────────────────── -->
      @if (flags.REVIEWS_MODULE) {
        <iu-divider></iu-divider>
        <section id="feat-reviews">
          <h2>⭐ Reviews Module</h2>
          <p class="desc">
            Full property reviews section: rating summary with animated breakdown bars,
            sort controls, ReviewCards with expand/collapse, landlord reply, verified badge.
            RatingDisplay widget available standalone (sm/md/lg sizes).
            <span style="color: var(--md-sys-color-primary); font-weight: 500;">
              Feature flag: REVIEWS_MODULE
            </span>
          </p>

          <!-- RatingDisplay standalone demo -->
          <div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap;margin-bottom:24px;padding:16px;background:var(--md-sys-color-surface-container-low);border-radius:12px;">
            <iu-rating-display [rating]="4.5" [count]="128" size="lg" />
            <iu-rating-display [rating]="3.7" [count]="42" size="md" />
            <iu-rating-display [rating]="2" [count]="7" size="sm" />
            <iu-rating-display [rating]="5" [showLabel]="false" size="md" />
          </div>

          <!-- Full property reviews -->
          <iu-property-reviews
            [reviews]="sampleReviews"
            propertyTitle="Apartamento T2 no Chiado"
            [pageSize]="4"
          />
        </section>
      }

      <!-- ── Sprint 020 — Payment / Checkout Flow ────────────────────── -->
      @if (flags.PAYMENT_MODULE) {
        <section class="feature-section" id="payment">
          <h2>💳 Payment / Checkout Flow</h2>
          <p class="desc">
            <code>&lt;iu-payment kind="summary"&gt;</code> + <code>&lt;iu-payment kind="confirmation"&gt;</code>.
            Fecha o loop booking → pagamento → confirmação.
            Flag: <code>PAYMENT_MODULE</code>
          </p>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px; align-items:start; flex-wrap:wrap;">
            <div>
              <h4 style="margin:0 0 12px;">Checkout</h4>
              <iu-payment
                kind="summary"
                [summary]="paymentSummary"
                (paymentSubmit)="onPaymentSubmit($event)"
              />
            </div>
            <div style="display:flex; flex-direction:column; gap:16px;">
              <div>
                <h4 style="margin:0 0 12px;">Confirmação — ✅ Sucesso</h4>
                <iu-payment
                  kind="confirmation"
                  [confirmation]="bookingConfirmed"
                  (contactLandlord)="notif.show({message:'📩 Chat com senhorio', type:'info'})"
                  (backToSearch)="notif.show({message:'🔍 De volta à pesquisa', type:'info'})"
                />
              </div>
              <div>
                <h4 style="margin:0 0 12px;">Confirmação — ⏳ Pendente</h4>
                <iu-payment kind="confirmation" [confirmation]="bookingPending" />
              </div>
            </div>
          </div>
        </section>
      }

      <!-- ── Sprint 020 — Landlord Analytics ───────────────────────── -->
      @if (flags.LANDLORD_ANALYTICS) {
        <section class="feature-section" id="landlord-analytics">
          <h2>📊 Landlord Analytics Dashboard</h2>
          <p class="desc">
            <code>iu-occupancy-chart</code>, <code>iu-revenue-widget</code>, <code>iu-listing-stats-card</code>.
            Métricas para senhorios. Flag: <code>LANDLORD_ANALYTICS</code>
          </p>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:20px;">
            <iu-occupancy-chart [summary]="occupancySummary" />
            <iu-revenue-widget [summary]="revenueSummary" />
          </div>
          <h4 style="margin:0 0 12px;">Imóveis do Senhorio</h4>
          <div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:16px;">
            @for (listing of analyticsListings; track listing.propertyId) {
              <iu-listing-stats-card
                [stats]="listing"
                (viewDetails)="notif.show({message:'👁 ' + $event, type:'info'})"
                (editListing)="notif.show({message:'✏️ edit: ' + $event, type:'success'})"
              />
            }
          </div>

          <!-- ═══ ESTUDO Onda 9c (opção A, sem push) — <iu-card> vs iu-listing-stats-card bespoke ═══ -->
          @if (analyticsListings.length > 0) {
            <div class="demo-block" style="margin-top: 24px; border-top: 1px dashed var(--md-sys-color-outline-variant, #ccc); padding-top: 20px;">
              <h4 style="margin: 0 0 8px;">🔬 Estudo — <code>&lt;iu-card&gt;</code> em vez de <code>iu-listing-stats-card</code> bespoke</h4>
              <p class="desc" style="margin: 0 0 12px; font-size: 13px;">
                Mesmo listing, duas implementações lado a lado: a bespoke (como já existia) vs. o módulo genérico
                <code>&lt;iu-card kind="stat"&gt;</code> com slot <code>footer</code> para as ações. A bespoke continua intacta.
              </p>
              <div style="display:flex; gap:20px; flex-wrap:wrap; align-items:flex-start;">
                <div style="width:280px;">
                  <p style="font-size:11px; font-weight:600; text-transform:uppercase; opacity:.6; margin:0 0 6px;">Bespoke — iu-listing-stats-card</p>
                  <iu-listing-stats-card [stats]="analyticsListings[0]" />
                </div>
                <div style="width:280px;">
                  <p style="font-size:11px; font-weight:600; text-transform:uppercase; opacity:.6; margin:0 0 6px;">Estudo — iu-card</p>
                  <iu-card kind="stat" [title]="analyticsListings[0].propertyTitle" [subtitle]="analyticsListings[0].propertyAddress">
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                      <div>
                        <div style="font-size:10px; color: var(--md-sys-color-on-surface-variant);">Renda mensal</div>
                        <div style="font-size:16px; font-weight:700; color: var(--md-sys-color-primary);">{{ analyticsListings[0].monthlyRent | currency:analyticsListings[0].currency:'symbol':'1.0-0' }}</div>
                      </div>
                      <div>
                        <div style="font-size:10px; color: var(--md-sys-color-on-surface-variant);">Ocupação</div>
                        <div style="font-size:16px; font-weight:700; color: var(--md-sys-color-primary);">{{ analyticsListings[0].occupancyRate }}%</div>
                      </div>
                    </div>
                    <div slot="footer" style="display:flex; gap:8px; font-size:12px; color: var(--md-sys-color-on-surface-variant); padding: 0 16px 12px;">
                      <span>{{ analyticsListings[0].totalViews }} visualizações</span>
                      <span>{{ analyticsListings[0].totalInquiries }} contactos</span>
                    </div>
                  </iu-card>
                </div>
              </div>
            </div>
          }
        </section>
      }

      <!-- ── Sprint 021 — i18n ─────────────────────────────────────── -->
      @if (flags.I18N_PT) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="i18n">
          <h2>🌍 Internacionalização (PT-PT / EN-GB)</h2>
          <p class="desc">
            <code>I18nService</code> Signal-based + <code>iu-locale-switcher</code>.
            Carrega <code>/locale/messages.pt.json</code> ou <code>messages.en.json</code>.
            Sem RxJS. Suporta interpolação de variáveis <code>&#123;&#123;key&#125;&#125;</code>.
            Flag: <code>I18N_PT</code>
          </p>
          <div class="demo-block">
            <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;flex-wrap:wrap;">
              <span style="font-size:14px;font-weight:600;color:var(--md-sys-color-on-surface-variant)">Mudar idioma:</span>
              <iu-locale-switcher />
              @if (i18n.loading()) {
                <span style="font-size:12px;color:var(--md-sys-color-on-surface-variant)">A carregar traduções…</span>
              }
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;">
              @for (key of i18nDemoKeys; track key) {
                <div style="
                  padding:10px 14px;
                  background:var(--md-sys-color-surface-container);
                  border-radius:10px;
                  display:flex;
                  flex-direction:column;
                  gap:4px;
                ">
                  <code style="font-size:0.72rem;color:var(--md-sys-color-on-surface-variant)">{{ key }}</code>
                  <span style="font-size:0.9rem;font-weight:500;color:var(--md-sys-color-on-surface)">{{ translate(key) }}</span>
                </div>
              }
            </div>
          </div>
        </section>
      }

      <!-- ── Sprint 021 — Admin Panel ──────────────────────────────── -->
      @if (flags.ADMIN_PANEL) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="admin-panel">
          <h2>🛡️ Admin / Moderation Panel</h2>
          <p class="desc">
            Painel de gestão centralizado para landlords e admins.
            4 tabs: <strong>Inquéritos</strong> · <strong>Reservas</strong> · <strong>Reviews</strong> · <strong>Imóveis</strong>.
            Angular Signals, M3 tokens. Flag: <code>ADMIN_PANEL</code>
          </p>
          <iu-admin-panel
            [inquiries]="adminInquiries"
            [bookings]="adminBookings"
            [reviews]="adminReviews"
            [properties]="adminProperties"
            (inquiryAction)="onAdminInquiryAction($event)"
            (bookingAction)="onAdminBookingAction($event)"
            (reviewAction)="onAdminReviewAction($event)"
            (propertyAction)="onAdminPropertyAction($event)"
          />
        </section>
      }

      <!-- ── Sprint 023 — Error Pages ──────────────────────────────────── -->
      @if (flags.ERROR_PAGES) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="error-pages">
          <h2>⚠️ Error Pages</h2>
          <p class="desc">
            <code>iu-not-found-page</code> (404) + <code>iu-error-page</code> (500/generic).
            M3 tokens, signal inputs, Go Home + Retry actions.
            Routes: <code>/error</code> · wildcard <code>**</code> → 404.
            Flag: <code>ERROR_PAGES</code>
          </p>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div>
              <h3 style="margin: 0 0 8px; font-size: 14px; color: var(--md-sys-color-on-surface-variant)">404 — Not Found</h3>
              <div style="border: 1px solid var(--md-sys-color-outline-variant, #cac4d0); border-radius: 12px; overflow: hidden; min-height: 240px;">
                <iu-not-found-page />
              </div>
            </div>
            <div>
              <h3 style="margin: 0 0 8px; font-size: 14px; color: var(--md-sys-color-on-surface-variant)">500 — Server Error</h3>
              <div style="border: 1px solid var(--md-sys-color-outline-variant, #cac4d0); border-radius: 12px; overflow: hidden; min-height: 240px;">
                <iu-error-page
                  [errorCode]="500"
                  [title]="'Something went wrong'"
                  [message]="'An unexpected server error occurred. Please try again.'"
                />
              </div>
            </div>
          </div>
        </section>
      }

      <!-- ── Sprint 023 — SSR + Hydration ──────────────────────────────── -->
      @if (flags.SSR_MODULE) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="ssr">
          <h2>🚀 Server-Side Rendering (SSR)</h2>
          <p class="desc">
            <strong>@angular/ssr</strong> wired up with <code>server.ts</code> (Express),
            <code>main.server.ts</code>, and <code>app.config.server.ts</code>.
            <br />
            Static routes (<code>/dashboard</code>, <code>/components</code>, <code>/features</code>, <code>/settings</code>)
            use <code>RenderMode.Prerender</code> (build-time HTML).
            Dynamic routes use <code>RenderMode.Server</code>.
            Module Federation remote (<code>/properties</code>) is CSR-only.
            <br /><br />
            Hydration (<code>HYDRATION_MODULE</code>): <code>provideClientHydration(withIncrementalHydration())</code> —
            the browser "adopts" the SSR-rendered HTML without a full re-render.
            Build with <code>nx run dashboard:esbuild-ssr</code>.
          </p>
          <div style="background: var(--md-sys-color-surface-container, #f3edf7); border-radius: 12px; padding: 20px; font-family: monospace; font-size: 13px; line-height: 1.8; color: var(--md-sys-color-on-surface-variant, #49454f)">
            <div>📄 apps/dashboard/<strong>server.ts</strong> — Express SSR handler</div>
            <div>📄 apps/dashboard/src/<strong>main.server.ts</strong> — server entry point</div>
            <div>📄 apps/dashboard/src/app/<strong>app.config.server.ts</strong> — server providers</div>
            <div>📄 apps/dashboard/src/app/<strong>app.routes.server.ts</strong> — render mode per route</div>
            <div>📄 apps/dashboard/<strong>project.json</strong>:esbuild-ssr — SSR build target</div>
            <br/>
            <div>🟢 Static prerender: /dashboard · /components · /features · /settings</div>
            <div>🔵 SSR on request: /components/:id · /features/:id</div>
            <div>⬜ CSR only: /properties (Module Federation)</div>
          </div>
        </section>
      }

      <!-- ── Sprint 024 — Web Vitals ───────────────────────────────────── -->
      @if (flags.WEB_VITALS) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="web-vitals">
          <h2>📊 Core Web Vitals</h2>
          <p class="desc">
            <strong>WebVitalsService</strong> uses native <code>PerformanceObserver</code> APIs
            to track LCP, CLS, INP and TTFB in real-time. All metrics are Angular Signals —
            fully reactive, zero RxJS. The <code>iu-web-vitals-widget</code> renders live ratings
            with M3 colour-coded tiles. Feature flag: <code>WEB_VITALS</code>.
          </p>
          <iu-web-vitals-widget title="Live Vitals — this page" />
        </section>
      }

      <!-- ── Sprint 027 — Property Availability Calendar ─────────────────── -->
      @if (flags.AVAILABILITY_CALENDAR) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="availability-calendar">
          <h2>📅 Property Availability Calendar</h2>
          <p class="desc">
            <strong>PropertyAvailabilityComponent</strong> renders a two-month booking calendar
            with signal-based state, M3 design tokens, and zero RxJS. Booked ranges are highlighted
            in error/red; user selections emit <code>dateRangeSelected</code> and
            <code>inquiryRequested</code> events. Feature flag: <code>AVAILABILITY_CALENDAR</code>.
          </p>
          <iu-property-availability
            propertyId="demo-prop-027"
            [bookedDates]="demoBookedDates()"
            [minStay]="2"
            [maxAdvanceDays]="90"
            (dateRangeSelected)="onAvailabilityRangeSelected($event)"
            (inquiryRequested)="onAvailabilityInquiry($event)"
          />
        </section>
      }

      <!-- ── Sprint 028 — Booking Checkout Flow ──────────────────────────── -->
      @if (flags.BOOKING_CONFIRMATION_FLOW) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="booking-checkout">
          <h2>🛒 Booking Checkout Flow</h2>
          <p class="desc">
            <strong>BookingCheckoutComponent</strong> — multi-step checkout (Review → Payment → Confirmation).
            Signal-based state machine using <code>createSignalForm()</code> for inline card/MBWay validation.
            Supports Cartão de Débito/Crédito, MB WAY, and Transferência Bancária.
            Feature flag: <code>BOOKING_CONFIRMATION_FLOW</code>.
          </p>
          <button class="iu-checkout-demo-btn" (click)="openCheckoutDemo()">
            <span class="material-symbols-outlined">shopping_cart_checkout</span>
            Abrir Demo de Checkout
          </button>
          @if (checkoutDemoOpen()) {
            <iu-booking-checkout
              [property]="checkoutDemoProperty()"
              [selectedRange]="checkoutDemoRange()"
              landlordName="Ana Ferreira"
              landlordPhone="+351 912 345 678"
              (checkoutComplete)="onCheckoutComplete($event)"
              (cancelled)="checkoutDemoOpen.set(false)"
            />
          }
        </section>
      }

      <!-- ── Sprint 029 — Payment Gateway (Mock Stripe) ───────────────────── -->
      @if (flags.PAYMENT_GATEWAY) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="payment-gateway">
          <h2>💳 Payment Gateway (Mock Stripe)</h2>
          <p class="desc">
            <strong>PaymentService</strong> — mock Stripe-compatible gateway using Angular Signals.
            Simulates network latency (800–1200ms), 90% success rate, card decline detection (4000* prefix).
            Ready for real Stripe SDK swap without changing callers.
            Feature flag: <code>PAYMENT_GATEWAY</code>.
          </p>
          <p class="payment-gateway-status">
            Gateway status: <strong>{{ paymentStatus() }}</strong>
          </p>
          <p class="desc">
            Onda 9b (NG-06): the standalone <code>iu-payment-gateway-demo</code> dev harness was
            retired (archived) — the gateway now drives the unified <code>&lt;iu-payment&gt;</code>
            lifecycle end-to-end. See the full proof surface:
          </p>
          <a class="payment-showcase-link" routerLink="/payment-showcase">
            Abrir Payment Showcase →
          </a>
        </section>
      }

      <!-- ── Sprint 030 — Payment Receipt ─────────────────────────────────── -->
      @if (flags.PAYMENT_RECEIPT) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="payment-receipt">
          <h2>🧾 Payment Receipt</h2>
          <p class="desc">
            <strong>&lt;iu-payment kind="receipt"&gt;</strong> + <strong>InvoiceService</strong> —
            Post-payment receipt with printable M3 layout, IVA breakdown, PDF download link,
            and status badge (paid/pending). Onda 9b (NG-06): the former
            <code>PaymentReceiptComponent</code> wrapper is folded into the unified
            <code>&lt;iu-payment&gt;</code> as its <code>receipt</code> kind — one deep
            component, narrower barrel. InvoiceService generates INV-YYYY-NNNN references
            and tracks all session invoices via signals.
            Feature flag: <code>PAYMENT_RECEIPT</code>.
          </p>
          <iu-payment kind="receipt" [invoice]="sampleInvoice()" />
        </section>
      }

      <!-- ── Sprint 030 — Landlord Revenue Dashboard ───────────────────────── -->
      @if (flags.LANDLORD_REVENUE) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="landlord-revenue">
          <h2>📊 Landlord Revenue Dashboard</h2>
          <p class="desc">
            <strong>LandlordRevenueComponent</strong> + <strong>RevenueAnalyticsService</strong> —
            Full revenue analytics: MRR, ARR, net profit (TTM), bookings, average occupancy,
            12-month bar chart (revenue vs expenses), and top-properties leaderboard with trend arrows.
            Signal-based — all KPIs are computed signals derived from the analytics state.
            Feature flag: <code>LANDLORD_REVENUE</code>.
          </p>
          <iu-landlord-revenue landlordId="dashboard-demo" />
        </section>
      }

      @if (flags.TENANT_DASHBOARD) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="tenant-dashboard">
          <h2>🏠 Tenant Dashboard</h2>
          <p class="desc">
            <strong>TenantDashboardComponent</strong> + <strong>TenantDashboardService</strong> —
            Renter-side analytics: KPI cards (total paid TTM, avg monthly, active bookings, saved favourites),
            active rental banner, 12-month spending bar chart (rent + fees), upcoming lease card,
            full payment history table with invoice refs, and saved favourite properties grid.
            Signal-based — all KPIs are computed signals. Counterpart to LandlordRevenueComponent.
            Feature flag: <code>TENANT_DASHBOARD</code>.
          </p>
          <iu-tenant-dashboard tenantId="demo-tenant-001" />
        </section>
      }

      <!-- ── Sprint 034 ── -->

      @if (flags.MAINTENANCE_MODULE) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="maintenance-module">
          <h2>🔧 Maintenance Module</h2>
          <p class="desc">
            <strong>MaintenanceRequestFormComponent</strong> + <strong>MaintenanceRequestListComponent</strong>
            + <strong>MaintenanceRequestService</strong> — Two-sided maintenance workflow.
            Tenants submit requests (category, priority, title, description via <code>createSignalForm()</code>).
            Landlords view all requests with expandable detail and status transitions
            (pending → in-progress → resolved/rejected). Signal-based CRUD with in-memory mock store.
            Feature flag: <code>MAINTENANCE_MODULE</code>.
          </p>
          <div style="display:flex;flex-direction:column;gap:24px;">
            <iu-maintenance-request-form
              tenantId="demo-tenant-001"
              tenantName="Demo Tenant"
              landlordId="demo-landlord-001"
              propertyId="p1"
              propertyTitle="Apartamento T2 no Chiado" />
            <iu-maintenance-request-list landlordId="demo-landlord-001" view="landlord" />
          </div>
        </section>
      }

      @if (flags.DOCUMENT_UPLOAD) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="document-upload">
          <h2>📎 Document Upload</h2>
          <p class="desc">
            <strong>DocumentUploadComponent</strong> — Drag-and-drop M3-styled file upload.
            Supports single/multiple files, MIME type + size + extension validation,
            image preview thumbnails, remove/clear-all controls, and accessible keyboard/ARIA support.
            Pure Angular Signals — no RxJS. Uses <code>FileValidationOptions</code> utilities.
            Feature flag: <code>DOCUMENT_UPLOAD</code>.
          </p>
          <div style="display:flex;flex-direction:column;gap:24px;max-width:640px;">
            <iu-document-upload
              label="Upload Rental Agreement"
              [maxSizeMb]="5"
              [allowedTypes]="['application/pdf','image/jpeg','image/png']"
              [allowedExtensions]="['.pdf','.jpg','.jpeg','.png']" />
            <iu-document-upload
              label="Upload Supporting Documents (multiple)"
              [multiple]="true"
              [maxFiles]="10"
              [maxSizeMb]="10" />
          </div>
        </section>
      }

      <!-- ── Sprint 035 ── -->

      @if (flags.LEASE_MODULE) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="lease-agreement-form">
          <h2>📄 Lease Agreement Form</h2>
          <p class="desc">
            <strong>LeaseAgreementFormComponent</strong> — Landlord-facing signal form to create lease agreements.
            Lease type selector (fixed / monthly / short-term), start/end dates, monthly rent, deposit,
            full terms textarea, and internal notes. Activates to "active" when both parties sign.
            Feature flag: <code>LEASE_MODULE</code>.
          </p>
          <iu-lease-agreement-form
            landlordId="landlord-001"
            landlordName="Carlos Mendes"
            propertyId="p1"
            propertyTitle="Apartamento T2 no Chiado"
            propertyAddress="Rua Garrett 42, 2º Dto, 1200-204 Lisboa"
            tenantId="tenant-001"
            tenantName="Ana Ferreira" />
        </section>
      }

      @if (flags.LEASE_VIEWER) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="lease-agreement-viewer">
          <h2>🔍 Lease Agreement Viewer</h2>
          <p class="desc">
            <strong>LeaseAgreementViewerComponent</strong> — Full lease viewer with status badge, parties,
            financial terms grid, terms scroll box, document attachments, and dual-signature CTA.
            Draft leases show a sign button; active leases show both signatures with timestamps.
            Feature flag: <code>LEASE_VIEWER</code>.
          </p>
          <div style="display:flex;flex-direction:column;gap:24px;">
            <iu-lease-agreement-viewer
              leaseId="lease-001"
              currentUserId="tenant-001"
              currentUserRole="tenant" />
            <iu-lease-agreement-viewer
              leaseId="lease-002"
              currentUserId="tenant-001"
              currentUserRole="tenant" />
          </div>
        </section>
      }

      @if (flags.TENANT_APPLICATION) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="tenant-application-form">
          <h2>📋 Tenant Application Form</h2>
          <p class="desc">
            <strong>TenantApplicationFormComponent</strong> — 5-step rental application form.
            Steps: Personal Info (phone, NIF with 9-digit pattern validation, nationality, occupants, pets)
            → Employment & Income → References (up to 3, with relationship type) → Cover Letter
            → Review & Submit. Pure Angular Signals, no RxJS.
            Feature flag: <code>TENANT_APPLICATION</code>.
          </p>
          <iu-tenant-application-form
            tenantId="tenant-001"
            tenantName="Ana Ferreira"
            tenantEmail="ana.ferreira@email.pt"
            propertyId="p1"
            propertyTitle="Apartamento T2 no Chiado"
            landlordId="landlord-001" />
        </section>
      }

      @if (flags.APPLICATION_REVIEW) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="application-review">
          <h2>🗂️ Application Review Panel</h2>
          <p class="desc">
            <strong>ApplicationStatusComponent</strong> — Landlord panel to review, approve, or reject
            tenant applications. Filter by status (All / New / Under Review / Approved / Rejected).
            Expandable cards showing full applicant details, income ratio bar, references, cover letter,
            and action buttons. Approve/Reject with optional rejection reason.
            Feature flag: <code>APPLICATION_REVIEW</code>.
          </p>
          <iu-application-status landlordId="landlord-001" />
        </section>
      }

      @if (flags.E_SIGNATURE_MODULE) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="e-signature">
          <h2>✍️ Digital E-Signature Flow</h2>
          <p class="desc">
            <strong>SignaturePadComponent</strong> — Canvas-based signature pad with touch/mouse/stylus support.
            Undo last stroke, clear, and confirm actions. Exports signature as PNG data URL.
            <strong>LeaseSigningFlowComponent</strong> — Orchestrates the dual-signature lease signing flow:
            landlord signs → notifies tenant → tenant signs → lease activates.
            State machine: idle → landlord_pending → landlord_signed → tenant_pending → completed.
            Feature flag: <code>E_SIGNATURE_MODULE</code>.
          </p>
          <iu-signature-pad
            label="Demonstração de Assinatura"
            signerName="Demo User"
          />
          <div style="margin-top: 24px;">
            <iu-lease-signing-flow
              leaseId="lease-002"
              currentRole="landlord"
              currentUserName="João Costa (Demo)"
            />
          </div>
        </section>
      }

      @if (flags.APPLICATION_PIPELINE) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="application-pipeline">
          <h2>🗂️ Application Pipeline Board</h2>
          <p class="desc">
            <strong>ApplicationKanbanComponent</strong> — 4-column Kanban board for the full application pipeline:
            Candidaturas → Em Análise → Aprovadas / Recusadas.
            Click a card to reveal quick actions. Integrates with ApplicationPipelineService
            which wraps TenantApplicationService for signal-based state management.
            Feature flag: <code>APPLICATION_PIPELINE</code>.
          </p>
          <iu-application-kanban landlordId="landlord-001" />
        </section>
      }

      @if (flags.NOTIFICATION_CENTER) {
        <iu-divider></iu-divider>
        <section class="feature-section" id="notification-center">
          <h2>🔔 Notification Center</h2>
          <p class="desc">
            <strong>NotificationCenterComponent</strong> — Full notification center drawer with category filtering.
            Tabs: All / Messages / Bookings / Maintenance / Leases / Payments / System.
            Mark individual or all notifications as read. Dismiss (remove) notifications.
            Trigger button with unread badge. Slide-in M3 drawer with overlay.
            Feature flag: <code>NOTIFICATION_CENTER</code>.
          </p>
          <iu-notification-center [embedded]="true" />
        </section>
      }

      <!-- ═══════════════════════════════════════════════════════ -->
      <!-- SPRINT 037 — Night Shift 2026-04-01                     -->
      <!-- ═══════════════════════════════════════════════════════ -->

      @if (flags.RENT_PAYMENT_PORTAL) {
        <section class="feature-section" id="rent-payment-portal">
          <h2>Rent Payment Portal</h2>
          <p class="desc">
            <strong>RentPaymentPortalComponent</strong> — Tenant-facing payment dashboard with KPI
            strip (paid this year, outstanding, streak, next due date), overdue alert banner,
            full payment schedule table with Pay Now / Receipt CTAs, and landlord read-only view.
            Feature flag: <code>RENT_PAYMENT_PORTAL</code>.
          </p>
          <div style="display:flex;flex-direction:column;gap:24px">
            <div>
              <h4 style="margin:0 0 12px;font-size:14px;color:var(--md-sys-color-on-surface-variant)">Tenant View</h4>
              <iu-rent-payment-portal mode="tenant" />
            </div>
            <div>
              <h4 style="margin:0 0 12px;font-size:14px;color:var(--md-sys-color-on-surface-variant)">Landlord View</h4>
              <iu-rent-payment-portal mode="landlord" landlordId="landlord-001" />
            </div>
          </div>
        </section>
      }

      @if (flags.PROPERTY_INSPECTION) {
        <section class="feature-section" id="property-inspection">
          <h2>Property Inspection</h2>
          <p class="desc">
            <strong>PropertyInspectionComponent</strong> — Move-in / move-out / routine / emergency
            inspection workflow. Per-room condition ratings (excellent → damaged), notes editing,
            inspector summary, and dual-signature sign-off. Status transitions: draft → in-progress →
            completed → signed.
            Feature flag: <code>PROPERTY_INSPECTION</code>.
          </p>
          <iu-property-inspection role="landlord" />
        </section>
      }

      @if (flags.DOCUMENT_VAULT) {
        <section class="feature-section" id="document-vault">
          <h2>Document Vault</h2>
          <p class="desc">
            <strong>DocumentVaultComponent</strong> — Centralised document repository for tenants
            and landlords. Sidebar navigation by category (leases, receipts, photos, IDs, contracts,
            inspections), document grid with file-type icons, storage usage meter, and upload / delete
            actions.
            Feature flag: <code>DOCUMENT_VAULT</code>.
          </p>
          <iu-document-vault />
        </section>
      }

      <!-- ═══════════════ Sprint 038 ═══════════════ -->

      @if (flags.VIEWING_SCHEDULER) {
        <section class="feature-section" id="viewing-scheduler">
          <h2>Viewing Scheduler</h2>
          <p class="feature-desc">
            <strong>ViewingSchedulerComponent</strong> — Property viewing appointment manager for landlords
            and tenants. KPI strip (pending/confirmed/completed), status-colour-coded viewing list with
            confirm, complete, no-show, and cancel actions. Supports in-person and virtual (meet link) viewings.
            Feature flag: <code>VIEWING_SCHEDULER</code>.
          </p>
          <iu-viewing-scheduler mode="landlord" />
        </section>
      }

      @if (flags.LEASE_RENEWAL) {
        <section class="feature-section" id="lease-renewal">
          <h2>Lease Renewal</h2>
          <p class="feature-desc">
            <strong>LeaseRenewalComponent</strong> — Lease renewal workflow manager. Shows expiring leases
            with urgency indicators (30/60/90 day thresholds), rent comparison (current vs proposed with
            % change), inline offer form for landlords, accept/decline for tenants, and overdue alert banner.
            Feature flag: <code>LEASE_RENEWAL</code>.
          </p>
          <iu-lease-renewal mode="landlord" />
        </section>
      }

      @if (flags.RENT_ARREARS) {
        <section class="feature-section" id="rent-arrears">
          <h2>Rent Arrears Manager</h2>
          <p class="feature-desc">
            <strong>RentArrearsComponent</strong> — Landlord-facing rent arrears dashboard. Portfolio-level
            KPIs (total outstanding, tenants in arrears, avg days overdue, critical cases), severity-coded
            record cards with send-reminder, payment plan setup, legal escalation, and resolve actions.
            Feature flag: <code>RENT_ARREARS</code>.
          </p>
          <iu-rent-arrears />
        </section>
      }

      <!-- ═══════════════ Sprint 039 ═══════════════ -->

      @if (flags.UTILITY_BILLS) {
        <section class="feature-section" id="utility-bills">
          <h2>Utility Bills Tracker</h2>
          <p class="feature-desc">
            <strong>UtilityBillsComponent</strong> — Track utility costs (electricity, water, gas,
            internet, waste) across your property portfolio. KPI strip, status/type filters,
            per-bill mark-paid and dispute actions, split-cost display, and overdue highlighting.
            Feature flag: <code>UTILITY_BILLS</code>.
          </p>
          <iu-utility-bills />
        </section>
      }

      @if (flags.PORTFOLIO_OVERVIEW) {
        <section class="feature-section" id="portfolio-overview">
          <h2>Portfolio Overview</h2>
          <p class="feature-desc">
            <strong>PortfolioOverviewComponent</strong> — High-level landlord portfolio dashboard.
            Total MRR, average occupancy rate, vacant/maintenance counts, MRR trend bar chart,
            occupancy progress bars per property, and pending-action alerts. Signal-driven, no RxJS.
            Feature flag: <code>PORTFOLIO_OVERVIEW</code>.
          </p>
          <iu-portfolio-overview />
        </section>
      }

      @if (flags.NOTIFICATION_PREFERENCES) {
        <section class="feature-section" id="notification-preferences">
          <h2>Notification Preferences</h2>
          <p class="feature-desc">
            <strong>NotificationPreferencesComponent</strong> — User notification settings panel.
            Per-category, per-channel toggles (email/SMS/push/in-app) with urgency labels, global
            channel kill-switches, enable-all/disable-all per channel, and unsaved-changes tracking
            with a save button. Fully signal-driven.
            Feature flag: <code>NOTIFICATION_PREFERENCES</code>.
          </p>
          <iu-notification-preferences />
        </section>
      }

      <!-- ═══════════════ Sprint 040 ═══════════════ -->

      @if (flags.YIELD_CALCULATOR) {
        <section class="feature-section" id="yield-calculator">
          <h2>Yield Calculator</h2>
          <p class="feature-desc">
            <strong>YieldCalculatorComponent</strong> — Calculadora de rentabilidade para senhorios
            PT. Computa yield bruto, yield líquido (após custos + IRS) e payback. Inclui presets
            para Lisboa (€8.191/m²) e Porto (~€4.000/m²). Two-way <code>model()</code> inputs,
            computeds reativos, sem RxJS.
            Feature flag: <code>YIELD_CALCULATOR</code>.
          </p>
          <iu-yield-calculator />
        </section>
      }

      @if (flags.MOVE_IN_CHECKLIST) {
        <section class="feature-section" id="move-in-checklist">
          <h2>Move-In Checklist</h2>
          <p class="feature-desc">
            <strong>MoveInChecklistComponent</strong> — Checklist de mudança para inquilinos PT.
            16 tarefas em 5 categorias (Serviços, Administrativo, Financeiro, Logística, Inspeção)
            com timing relativo (D-14 a D+30), progresso por categoria e meter global. Construído
            apenas com <code>--md-sys-*</code> tokens — sem componentes <code>@material/web</code>
            (library em maintenance mode).
            Feature flag: <code>MOVE_IN_CHECKLIST</code>.
          </p>
          <iu-move-in-checklist />
        </section>
      }

      <!-- ═══════════════ Sprint 050 ═══════════════ -->

      @if (flags.MOVE_OUT_CHECKLIST) {
        <section class="feature-section" id="move-out-checklist">
          <h2>Move-Out Checklist</h2>
          <p class="feature-desc">
            <strong>MoveOutChecklistComponent</strong> — Counterpart simétrico ao
            <code>MoveInChecklist</code>: contracto denúncia (NRAU art. 1098.º — janela 30-120 dias),
            terminação de utilities, walk-through e reclamação de caução. Categorias (Notice,
            Utilities, Walk-Through, Caução, Logística) com timing relativo ao move-out e progresso
            por categoria.
            Feature flag: <code>MOVE_OUT_CHECKLIST</code>.
          </p>
          <iu-move-out-checklist />
        </section>
      }

      @if (flags.PROPERTY_INVENTORY) {
        <section class="feature-section" id="property-inventory">
          <h2>Property Inventory</h2>
          <p class="feature-desc">
            <strong>InventoryChecklistComponent</strong> — Inventário itemizado de recheio (seed
            de 15 itens para T2 PT). Captura condição no move-in vs move-out e classifica delta
            (unchanged / wear / damage / loss) com retenção sugerida — feed direto para o
            <code>DepositReturnEstimator</code>. Cumprimento NRAU art. 5.º.
            Feature flag: <code>PROPERTY_INVENTORY</code>.
          </p>
          <iu-inventory-checklist />
        </section>
      }

      <!-- ═══════════════ Sprint 049 ═══════════════ -->

      @if (flags.PORTFOLIO_TAX_LIFECYCLE_WIDGET) {
        <section class="feature-section" id="portfolio-tax-lifecycle">
          <h2>Portfolio Tax Lifecycle</h2>
          <p class="feature-desc">
            <strong>PortfolioTaxLifecycleWidgetComponent</strong> — Meta-consumer que agrega a
            carga fiscal anual recorrente (IMI + AIMI portfolio-wide + IRS Cat. F por regime)
            sobre as 8 propriedades mock, com eventos projectados opcionais
            (venda → mais-valias residente / compra → IMT + IS). Fecha o gap deixado pelos
            calculadores standalone do Sprint 048.
            Feature flag: <code>PORTFOLIO_TAX_LIFECYCLE_WIDGET</code>.
          </p>
          <iu-portfolio-tax-lifecycle />
        </section>
      }

      <!-- ═══════════════ Sprint 051 ═══════════════ -->

      @if (flags.PORTFOLIO_LIFECYCLE_WIDGET) {
        <section class="feature-section" id="portfolio-lifecycle">
          <h2>Portfolio Operational Lifecycle</h2>
          <p class="feature-desc">
            <strong>PortfolioLifecycleWidgetComponent</strong> — Counterpart operacional ao
            <code>PortfolioTaxLifecycleWidget</code> (Sprint 049). Agrega, ao longo das 8
            propriedades mock, o stage de cada lease (move-in / steady / move-out), o número
            de itens com delta de inventário e a dedução sugerida — fechando o triângulo
            lifecycle × inventory × caução ao nível do portfolio.
            Feature flag: <code>PORTFOLIO_LIFECYCLE_WIDGET</code>.
          </p>
          <iu-portfolio-lifecycle />
        </section>
      }

      <!-- ═══════════════ Sprint 052 ═══════════════ -->

      @if (flags.PROPERTY_TRANSACTION_COST_CALCULATOR) {
        <section class="feature-section" id="property-transaction-cost-calculator">
          <h2>Property Transaction Cost Calculator</h2>
          <p class="feature-desc">
            <strong>PropertyTransactionCostService + PropertyTransactionCostCalculatorComponent</strong> —
            Meta-consumer single-transaction que combina IMT (compra: HPP/outros + IS 0.8% +
            notário) e Mais-Valias Imobiliárias (venda: 50%/100% × 28%) num único quadro
            side-by-side. Expõe a fricção total da transacção (custo comprador − líquido vendedor)
            isolada do preço — fecha o quadrado compra × venda × titularidade × disposição
            operacional ao nível single-property.
            Feature flag: <code>PROPERTY_TRANSACTION_COST_CALCULATOR</code>.
          </p>
          <iu-property-transaction-cost-calculator />
        </section>
      }

      <!-- ═══════════════ Sprint 053 — Catalog wiring de calculators standalone ═══════════════ -->

      @if (flags.MAIS_VALIAS_IMOBILIARIAS_CALCULATOR) {
        <section class="feature-section" id="mais-valias">
          <h2>Mais-Valias Imobiliárias Calculator</h2>
          <p class="feature-desc">
            <strong>MaisValiasImobiliariasService + MaisValiasImobiliariasCalculatorComponent</strong> —
            Calculador IRS Cat. G para venda de imóvel: coeficiente desvalorização monetária
            (Portaria 314/2024), 50% tributável residente / 100% não-residente, escolha entre
            taxa autónoma 28% e englobamento progressivo (escalões 2026). Sprint 047 sem entrada
            navegável directa até agora.
            Feature flag: <code>MAIS_VALIAS_IMOBILIARIAS_CALCULATOR</code>.
          </p>
          <iu-mais-valias-imobiliarias-calculator />
        </section>
      }

      @if (flags.AIMI_CALCULATOR) {
        <section class="feature-section" id="aimi">
          <h2>AIMI Calculator</h2>
          <p class="feature-desc">
            <strong>AIMIService + AIMICalculatorComponent</strong> —
            Adicional ao IMI: dedução €600k singular / €1.2M casal conjunto / 0 sociedades,
            escalões progressivos 0.7%/1.0%/1.5% (singulares e casais) ou taxa fixa 0.4%
            (sociedades), apenas urbano habitacional + terreno construção. Sprint 048 sem
            secção própria até agora.
            Feature flag: <code>AIMI_CALCULATOR</code>.
          </p>
          <iu-aimi-calculator />
        </section>
      }

      @if (flags.IMT_CALCULATOR) {
        <section class="feature-section" id="imt">
          <h2>IMT Calculator</h2>
          <p class="feature-desc">
            <strong>IMTService + IMTCalculatorComponent</strong> —
            Imposto Municipal sobre Transmissões Onerosas (compra): tabelas escalonadas 2026
            HPP (isento até ~€101.917) vs outros fins (1% inicial), taxa fixa 5% rústicos,
            isenção jovens 1ª habitação até €316.772, IS 0.8% sempre devido. Sprint 048 sem
            secção própria até agora.
            Feature flag: <code>IMT_CALCULATOR</code>.
          </p>
          <iu-imt-calculator />
        </section>
      }

      @if (flags.ANNUAL_TAX_BURDEN_AGGREGATOR) {
        <section class="feature-section" id="annual-tax-burden">
          <h2>Annual Property Tax Burden</h2>
          <p class="feature-desc">
            <strong>AnnualPropertyTaxBurdenService + AnnualPropertyTaxBurdenComponent</strong> —
            Meta-consumer que cruza, ao nível portfolio e para um único ano fiscal, os quatro
            impostos prediais portugueses (IMI · AIMI · IRS Cat. F · Mais-Valias) e devolve
            também o calendário datado de pagamentos (regras AT 2026 para fraccionamento de
            IMI; AIMI 30 Set; IRS Cat. F Modelo 3 deadline 30 Jun ano seguinte). Complementa
            <code>PortfolioTaxLifecycleWidget</code> (Sprint 049) com o eixo temporal explícito.
            Feature flag: <code>ANNUAL_TAX_BURDEN_AGGREGATOR</code>.
          </p>
          <iu-annual-property-tax-burden />
        </section>
      }

      @if (flags.INSURANCE_TRACKER_UI && flags.INSURANCE_TRACKER_CATALOG_WIRING) {
        <section class="feature-section" id="insurance-tracker">
          <h2>Insurance Tracker</h2>
          <p class="feature-desc">
            <strong>InsuranceTrackerService + InsuranceTrackerComponent</strong> —
            Landlord policy register (multirriscos / responsabilidade civil / conteúdo) com
            three-tab layout (activas / a expirar em 30 dias / expiradas), cards agrupados
            por tipo, acções de renovar/remover e modal de adição. Service expõe buckets
            via signals computed (<code>activePolicies</code>, <code>expiringSoon</code>,
            <code>expired</code>) directamente do registro persistido. Entry point criado
            na Sprint 054 (carry-over de 3 noites desde Sprint 043).
            Feature flags: <code>INSURANCE_TRACKER_UI</code> + <code>INSURANCE_TRACKER_CATALOG_WIRING</code>.
          </p>
          <iu-insurance-tracker />
        </section>
      }

      <!-- ═══════════════ Sprint 055 — Catalog wiring de tools/calculators standalone órfãos ═══════════════ -->

      @if (flags.IMI_CALCULATOR) {
        <section class="feature-section" id="imi-calculator">
          <h2>IMI Calculator</h2>
          <p class="feature-desc">
            <strong>IMICalculatorService + IMICalculatorComponent</strong> —
            Imposto Municipal sobre Imóveis: VPT × taxa do concelho (Lisboa/Porto/Cascais/etc.),
            desconto por agregado familiar (dependentes) e calendário de fraccionamento AT
            (1/2/3 prestações). Componente existente sem entrada navegável até agora.
            Feature flag: <code>IMI_CALCULATOR</code>.
          </p>
          <iu-imi-calculator />
        </section>
      }

      @if (flags.IRS_CAT_F_CALCULATOR) {
        <section class="feature-section" id="irs-categoria-f">
          <h2>IRS Categoria F Calculator</h2>
          <p class="feature-desc">
            <strong>IRSCategoriaFService + IRSCategoriaFCalculatorComponent</strong> —
            Rendimentos prediais (arrendamento): rendimento bruto menos despesas dedutíveis por
            categoria, taxa autónoma 28% vs englobamento nos escalões progressivos 2026, com
            taxa efectiva. Componente existente sem entrada navegável até agora.
            Feature flag: <code>IRS_CAT_F_CALCULATOR</code>.
          </p>
          <iu-irs-categoria-f-calculator />
        </section>
      }

      @if (flags.CREDITO_HABITACAO_SIMULATOR) {
        <section class="feature-section" id="credito-habitacao">
          <h2>Crédito Habitação Simulator</h2>
          <p class="feature-desc">
            <strong>CreditoHabitacaoService + CreditoHabitacaoSimulatorComponent</strong> —
            Simulador de crédito à habitação PT: fórmula Price, TAEG aproximada (Newton-Raphson),
            Euribor 3M/6M/12M ou taxa fixa, LTV e plano de amortização parcial (primeiros 12 +
            últimos 12 meses). Componente existente sem entrada navegável até agora.
            Feature flag: <code>CREDITO_HABITACAO_SIMULATOR</code>.
          </p>
          <iu-credito-habitacao-simulator />
        </section>
      }

      @if (flags.RENT_ESCALATION_CALCULATOR) {
        <section class="feature-section" id="rent-escalation">
          <h2>Rent Escalation Calculator</h2>
          <p class="feature-desc">
            <strong>RentEscalationService + RentEscalationCalculatorComponent</strong> —
            Actualização anual de renda NRAU art. 24.º com coeficientes das Portarias (2018-2026)
            e tabela de override ano-a-ano. Componente existente sem entrada navegável até agora.
            Feature flag: <code>RENT_ESCALATION_CALCULATOR</code>.
          </p>
          <iu-rent-escalation-calculator />
        </section>
      }

      @if (flags.RENT_RECEIPT_GENERATOR) {
        <section class="feature-section" id="rent-receipt">
          <h2>Rent Receipt Generator</h2>
          <p class="feature-desc">
            <strong>RentReceiptService + RentReceiptGeneratorComponent</strong> —
            Emissor de recibo de renda com retenção IRS Cat. F (default 25%) e layout imprimível
            estilo AT. Componente existente sem entrada navegável até agora.
            Feature flag: <code>RENT_RECEIPT_GENERATOR</code>.
          </p>
          <iu-rent-receipt-generator />
        </section>
      }

      @if (flags.TAX_STATEMENT_GENERATOR) {
        <section class="feature-section" id="tax-statement">
          <h2>Tax Statement Generator</h2>
          <p class="feature-desc">
            <strong>TaxStatementService + TaxStatementGeneratorComponent</strong> —
            Mapa anual IRS Cat. F (rendimento bruto / despesas dedutíveis por categoria / líquido /
            taxa efectiva) para Modelo 3 Anexo F. Componente existente sem entrada navegável até agora.
            Feature flag: <code>TAX_STATEMENT_GENERATOR</code>.
          </p>
          <iu-tax-statement-generator />
        </section>
      }

      @if (flags.DEPOSIT_RETURN_ESTIMATOR) {
        <section class="feature-section" id="deposit-return">
          <h2>Deposit Return Estimator</h2>
          <p class="feature-desc">
            <strong>DepositReturnService + DepositReturnEstimatorComponent</strong> —
            Estimador de devolução de caução (NRAU art. 13.º): deduções itemizadas por categoria
            e percentagem de retenção administrativa. Componente existente sem entrada navegável até agora.
            Feature flag: <code>DEPOSIT_RETURN_ESTIMATOR</code>.
          </p>
          <iu-deposit-return-estimator />
        </section>
      }

      @if (flags.ENERGY_CERTIFICATE_CHECKER) {
        <section class="feature-section" id="energy-certificate">
          <h2>Energy Certificate Checker</h2>
          <p class="feature-desc">
            <strong>EnergyCertificateService + EnergyCertificateCheckerComponent</strong> —
            Validador de Certificado Energético (classes ADENE A+/A/B/B-/C/D/E/F): validade,
            poupança vs classe A e conformidade legal (DL 118/2013). Componente existente sem
            entrada navegável até agora.
            Feature flag: <code>ENERGY_CERTIFICATE_CHECKER</code>.
          </p>
          <iu-energy-certificate-checker />
        </section>
      }

      @if (flags.COMMUNICATION_CENTER) {
        <section class="feature-section" id="communication-center">
          <h2>Communication Center</h2>
          <p class="feature-desc">
            <strong>CommunicationCenterStateService + CommunicationCenterComponent</strong> —
            Consumidor de templates: sidebar por categoria, editor de placeholders, pré-visualização
            live e acções send/copy com histórico. Componente existente sem entrada navegável até agora.
            Feature flag: <code>COMMUNICATION_CENTER</code>.
          </p>
          <iu-communication-center />
        </section>
      }

      <!-- ═══════════════ Sprint 045 — Dashboard consumer trilogy ═══════════════ -->

      @if (flags.PORTFOLIO_ROUNDUP) {
        <section class="feature-section" id="portfolio-roundup">
          <h2>Portfolio Roundup</h2>
          <p class="feature-desc">
            <strong>PortfolioRoundupComponent</strong> — Compact 3-card meta-consumer summarizing
            the Sprint 045 trilogy: weighted net yield, IRS Cat. F best scenario, compliance %.
            Click any card to jump directly to the matching detailed section below.
            Feature flag: <code>PORTFOLIO_ROUNDUP</code>.
          </p>
          <iu-portfolio-roundup (detail)="onPortfolioRoundupDetail($event)" />
        </section>
      }

      @if (flags.PORTFOLIO_YIELD_OVERVIEW) {
        <section class="feature-section" id="portfolio-yield-overview">
          <h2>Portfolio Yield Overview</h2>
          <p class="feature-desc">
            <strong>PortfolioYieldOverviewComponent</strong> — Per-property gross & net yield
            (after IMI + maintenance + IRS Cat. F retention). Sortable columns, weighted aggregates,
            delta vs portfolio average. Consumer of <code>PortfolioMockService</code> (8 Lisbon properties).
            Feature flag: <code>PORTFOLIO_YIELD_OVERVIEW</code>.
          </p>
          <iu-portfolio-yield-overview />
        </section>
      }

      @if (flags.PORTFOLIO_FISCAL_SUMMARY) {
        <section class="feature-section" id="portfolio-fiscal-summary">
          <h2>Portfolio Fiscal Summary</h2>
          <p class="feature-desc">
            <strong>PortfolioFiscalSummaryComponent</strong> — IRS Cat. F aggregate over the
            whole portfolio: bruto / IMI / manutenção / dedutíveis / líquido per property, plus
            actual vs all-autónoma vs all-englobamento scenarios with recommendation.
            Feature flag: <code>PORTFOLIO_FISCAL_SUMMARY</code>.
          </p>
          <iu-portfolio-fiscal-summary />
        </section>
      }

      @if (flags.PORTFOLIO_COMPLIANCE_MATRIX) {
        <section class="feature-section" id="portfolio-compliance-matrix">
          <h2>Portfolio Compliance Matrix</h2>
          <p class="feature-desc">
            <strong>PortfolioComplianceMatrixComponent</strong> — Property × dimension matrix
            (energy / insurance / lease) with ok / warning / expired cells, aggregate compliance %,
            and a prioritized action list (critical first).
            Feature flag: <code>PORTFOLIO_COMPLIANCE_MATRIX</code>.
          </p>
          <iu-portfolio-compliance-matrix />
        </section>
      }

      @if (flags.SIGNAL_FORMS_POC) {
        <section class="feature-section" id="signal-forms-poc">
          <h2>Signal Forms PoC (Angular 22 GA)</h2>
          <p class="feature-desc">
            <strong>SignalFormsPocComponent</strong> — property-inquiry form built with
            Angular 22's official <code>&#64;angular/forms/signals</code> API
            (<code>form()</code> + declarative schema), the GA replacement for the repo's
            bespoke <code>createSignalForm</code> util. Side-by-side additive PoC:
            <code>[formField]</code> two-way binding, inline
            <code>required</code>/<code>email</code>/<code>minLength</code>/<code>maxLength</code>
            validators, touched-aware errors + submit gating. Feature flag:
            <code>SIGNAL_FORMS_POC</code>.
          </p>
          <iu-signal-forms-poc />
        </section>
      }

      @if (flags.SIGNAL_FORMS_LISTING) {
        <section class="feature-section" id="signal-forms-listing">
          <h2>Signal Forms — cross-field (Angular 22)</h2>
          <p class="feature-desc">
            <strong>SignalFormsListingComponent</strong> — the complex, cross-validated
            companion to the inquiry PoC. A property-listing form (mirroring the bespoke
            <code>AddProperty</code> fields) that stresses Angular 22's official
            <code>&#64;angular/forms/signals</code> API on real cross-field rules via
            <code>validate(path, (&#123;valueOf&#125;) =&gt; …)</code>: the deposit is
            constrained to 1×–3× the monthly rent and a <em>studio</em> may not declare
            bedrooms. Also typed number/enum/date fields with <code>min</code>/<code>max</code>
            limits and a custom runtime future-date guard. Feature flag:
            <code>SIGNAL_FORMS_LISTING</code>.
          </p>
          <iu-signal-forms-listing />
        </section>
      }

      @if (flags.SIGNAL_FORMS_ROSTER) {
        <section class="feature-section" id="signal-forms-roster">
          <h2>Signal Forms — dynamic arrays (Angular 22)</h2>
          <p class="feature-desc">
            <strong>SignalFormsRosterComponent</strong> — the dynamic-array PoC, third in
            the migration line. A split-lease roster where co-tenants
            (<code>&#123;name, email, sharePct&#125;</code>) are a <em>repeating array</em>
            validated per-item with <code>applyEach(path.tenants, …)</code>, the array carries
            a <code>minLength</code> (≥1 tenant), and a cross-item <em>tree rule</em> via
            <code>validate(path.tenants, …)</code> requires the shares to sum to 100%. Add and
            remove tenants live — <code>form()</code> reconciles the field nodes. Feature flag:
            <code>SIGNAL_FORMS_ROSTER</code>.
          </p>
          <iu-signal-forms-roster />
        </section>
      }

      @if (flags.SIGNAL_FORMS_ASYNC) {
        <section class="feature-section" id="signal-forms-async">
          <h2>Signal Forms — async validation (Angular 22)</h2>
          <p class="feature-desc">
            <strong>SignalFormsAsyncComponent</strong> — the async-validation PoC, the
            last unproven surface in the migration line. A listing-reference field checked
            for uniqueness against a mock backend via
            <code>validateAsync(path, &#123;params, factory: resource(), onSuccess, onError&#125;)</code>:
            synchronous rules <em>gate</em> the async check (a too-short or invalid reference
            never hits the backend), <code>field().pending()</code> drives a live spinner and
            disables submit, and a debounce delays the resource until typing stops. Try
            <code>lisboarent</code>, <code>admin</code>, <code>arroios-t3</code> or
            <code>demo</code> — all taken. Feature flag: <code>SIGNAL_FORMS_ASYNC</code>.
          </p>
          <iu-signal-forms-async />
        </section>
      }

      @if (flags.AUTH_REGISTER_SIGNAL_FORM) {
        <section class="feature-section" id="auth-register-signal-form">
          <h2>Signal Forms — real product form migration (Angular 22)</h2>
          <p class="feature-desc">
            <strong>AuthRegisterSignalFormComponent</strong> — the first migration of a
            <em>real product form</em> (the LisboaRent registration form) off the bespoke
            <code>createSignalForm</code> util onto Angular 22's official
            <code>@angular/forms/signals</code> <code>form()</code> API, after four PoCs
            de-risked every surface. It's a faithful side-by-side twin of
            <code>AuthRegister</code>: identical markup, styles, outputs and
            <code>AuthService</code> wiring — only the form engine differs. Confirm-password
            is now a first-class model field validated cross-field via
            <code>validate(path.confirmPassword, (&#123;valueOf&#125;) =&gt; …)</code> against
            <code>password</code>. A parity spec asserts both twins hand <code>register()</code>
            a byte-identical payload. Feature flag: <code>AUTH_REGISTER_SIGNAL_FORM</code>.
          </p>
          <iu-auth-register-signal-form />
        </section>
      }

      @if (flags.TENANT_APPLICATION_SIGNAL_FORM) {
        <section class="feature-section" id="tenant-application-signal-form">
          <h2>Signal Forms — migration #2: multi-step tenant application (Angular 22)</h2>
          <p class="feature-desc">
            <strong>TenantApplicationSignalFormComponent</strong> — the second migration of a
            <em>real product form</em> (the 5-step rental application) off the bespoke
            <code>createSignalForm</code> util onto Angular 22's official
            <code>@angular/forms/signals</code> <code>form()</code> API. A faithful side-by-side
            twin of <code>TenantApplicationForm</code>: identical flow, markup, styles, outputs and
            <code>TenantApplicationService</code> wiring — only the form engine differs. It exercises
            surfaces migration #1 didn't: the NIF <code>pattern(/^\d&#123;9&#125;$/)</code> validator,
            <strong>native number parse</strong> on income/occupants
            (<code>[formField]</code> on <code>&lt;input type="number"&gt;</code>, replacing manual
            <code>Number()</code> coercion), and imperative field writes via
            <code>f.field().value.set()</code> for the segmented employment/pets choosers. A parity
            spec asserts both twins hand <code>submit()</code> a byte-identical payload. Feature flag:
            <code>TENANT_APPLICATION_SIGNAL_FORM</code>.
          </p>
          <iu-tenant-application-signal-form
            tenantId="tenant-001"
            tenantName="Ana Ferreira"
            tenantEmail="ana.ferreira@email.pt"
            propertyId="p1"
            propertyTitle="Apartamento T2 no Chiado"
            landlordId="landlord-001" />
        </section>
      }

    </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    :host { display: block; }
    .payment-showcase-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 10px 20px;
      border-radius: 100px;
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
      font-weight: 600;
      font-size: 14px;
      text-decoration: none;
      transition: opacity 0.18s, transform 0.1s;
    }
    .payment-showcase-link:hover { opacity: 0.92; }
    .payment-showcase-link:active { transform: scale(0.98); }
    .features-layout {
      max-width: 1440px;
      margin: 0 auto;
    }
    .features-layout.has-toc {
      display: block;
    }
    @media (min-width: 1024px) {
      .features-layout.has-toc {
        display: grid;
        grid-template-columns: 240px minmax(0, 1fr);
        gap: 24px;
        align-items: start;
      }
    }
    .features-toc {
      display: none;
    }
    @media (min-width: 1024px) {
      .features-toc {
        display: block;
        position: sticky;
        top: 16px;
        max-height: calc(100vh - 32px);
        overflow-y: auto;
        padding: 16px 12px;
        background: var(--md-sys-color-surface-container, #f3edf7);
        border-radius: 12px;
        font-family: var(--md-sys-typescale-label-large-font-family, system-ui, sans-serif);
      }
    }
    .toc-title {
      margin: 0 0 8px 0;
      padding: 0 8px;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--md-sys-color-on-surface-variant);
    }
    .toc-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .toc-link {
      display: block;
      width: 100%;
      text-align: left;
      padding: 6px 10px;
      border: none;
      background: transparent;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.875rem;
      color: var(--md-sys-color-on-surface);
      transition: background 0.15s, color 0.15s;
    }
    .toc-link:hover {
      background: var(--md-sys-color-secondary-container, rgba(103, 80, 164, 0.08));
      color: var(--md-sys-color-on-secondary-container, var(--md-sys-color-primary));
    }
    .features-catalog {
      max-width: 1200px;
      margin: 0 auto;
      padding: 24px;
    }
    h1 {
      font-size: 2rem;
      font-weight: 700;
      margin-bottom: 8px;
      color: var(--md-sys-color-primary, #6750a4);
    }
    .subtitle {
      color: var(--md-sys-color-on-surface-variant);
      margin-bottom: 24px;
    }
    .desc {
      color: var(--md-sys-color-on-surface-variant);
      margin-bottom: 16px;
      font-size: 0.95rem;
    }
    .iu-checkout-demo-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 12px 24px;
      border-radius: 100px;
      background: var(--md-sys-color-primary, #6750A4);
      color: var(--md-sys-color-on-primary, #fff);
      border: none;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: opacity .15s;
    }
    .iu-checkout-demo-btn:hover { opacity: .88; }
    section { margin: 32px 0; }
    h2 {
      font-size: 1.5rem;
      font-weight: 500;
      margin-bottom: 8px;
      color: var(--md-sys-color-on-surface);
    }
    h3 {
      font-size: 1rem;
      font-weight: 500;
      margin-bottom: 8px;
      color: var(--md-sys-color-on-surface-variant);
    }
    .demo-block {
      background: var(--md-sys-color-surface-container-low, #f7f2fa);
      border-radius: 16px;
      padding: 24px;
    }
    /* Sprint 015 — Auth overlay */
    .iu-auth-overlay {
      position: fixed;
      inset: 0;
      z-index: 1100;
      background: rgba(0,0,0,.48);
      backdrop-filter: blur(2px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .iu-auth-panel {
      background: var(--md-sys-color-surface, #fffbfe);
      border-radius: 28px;
      max-width: 520px;
      width: 100%;
      max-height: 92vh;
      overflow-y: auto;
      box-shadow: 0 8px 32px rgba(0,0,0,.24);
    }
    .form-result {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      margin-bottom: 20px;
      background: var(--md-sys-color-primary-container);
      border-radius: 12px;
      .material-symbols-outlined { font-size: 22px; flex-shrink: 0; margin-top: 1px; }
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
    }
    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
    }
    .chart-card {
      background: var(--md-sys-color-surface-container-low, #f7f2fa);
      border-radius: 16px;
      padding: 20px;
    }
    .empty-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }
    .shortcuts-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 20px;
    }
    .shortcut-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.9rem;
    }
    kbd {
      background: var(--md-sys-color-surface-container, #ece6f0);
      border: 1px solid var(--md-sys-color-outline-variant, #cac4d0);
      border-radius: 6px;
      padding: 2px 8px;
      font-family: monospace;
      font-size: 0.85rem;
      color: var(--md-sys-color-on-surface);
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    code {
      font-family: monospace;
      background: var(--md-sys-color-surface-container, #ece6f0);
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 0.85em;
    }

    /* Sprint 012 — Filter + Grid layout */
    .property-layout {
      display: flex;
      gap: 24px;
      align-items: flex-start;
    }
    .property-grid-wrap { flex: 1; min-width: 0; }
    @media (max-width: 768px) {
      .property-layout { flex-direction: column; }
      .property-layout iu-property-filter { max-width: 100%; }
    }
  `],
})
export class FeaturesPageComponent implements OnInit, OnDestroy {
  private notif = inject(NotificationService);
  private themeService = inject(ThemeService);
  private shortcuts = inject(KeyboardShortcutService);

  // ── Sprint 011 — PropertyResource ─────────────────────────────
  readonly propertyResource = inject(PropertyResourceService);
  /** Currently selected property for detail view (null = list view) */
  readonly selectedProperty = signal<PropertyData | null>(null);

  // ── Sprint 012 — Favourites + Filter ──────────────────────────
  readonly favourites = inject(FavouritesService);
  readonly activeFilter = signal<PropertyFilterState | null>(null);

  // ── Sprint 013 — Map ───────────────────────────────────────────
  readonly mapMarkers = signal<PropertyMapMarker[]>(MOCK_MAP_MARKERS);
  readonly lastMapClick = signal<PropertyData | null>(null);

  // ── Sprint 013 — Comparison ────────────────────────────────────
  readonly removedFromComparison = signal<Set<string | number>>(new Set());

  readonly comparisonProperties = computed(() => {
    // Prefer favourited properties; fall back to first 3 mock items
    const favIds = new Set(this.favourites.ids());
    const all = MOCK_MAP_MARKERS.map(m => m.property);
    const removed = this.removedFromComparison();
    const favoured = all.filter(p => favIds.has(String(p.id)) && !removed.has(p.id));
    if (favoured.length >= 2) return favoured.slice(0, 3);
    return all.filter(p => !removed.has(p.id)).slice(0, 3);
  });

  // ── Sprint 013 — Paginator ─────────────────────────────────────
  readonly allProperties = signal<PropertyData[]>(MOCK_MAP_MARKERS.map(m => m.property));
  readonly paginatorPage = signal<number>(0);
  readonly paginatorPageSize = signal<number>(3);

  readonly pagedProperties = computed(() => {
    const start = this.paginatorPage() * this.paginatorPageSize();
    return this.allProperties().slice(start, start + this.paginatorPageSize());
  });

  readonly filteredProperties = computed(() => {
    const f = this.activeFilter();
    const all = this.sampleProperties;
    if (!f) return all;
    return all.filter(p => {
      if (f.types.length > 0 && !f.types.includes(p.type)) return false;
      if (f.priceMin !== null && p.priceMonthly < f.priceMin) return false;
      if (f.priceMax !== null && p.priceMonthly > f.priceMax) return false;
      if (f.bedroomsMin !== null && p.bedrooms < f.bedroomsMin) return false;
      if (f.areaMin !== null && p.areaSqm < f.areaMin) return false;
      if (f.areaMax !== null && p.areaSqm > f.areaMax) return false;
      if (f.availableOnly && !p.badges?.includes('available')) return false;
      if (f.verifiedOnly && !p.badges?.includes('verified')) return false;
      return true;
    });
  });

  // Data Table
  userColumns = USER_COLUMNS;
  users = SAMPLE_USERS;

  // Search
  searchResults = signal<SearchResult[]>([]);
  searchLoading = signal(false);
  lastSelected = signal('');
  private allResults = SEARCH_DATA;

  // Theme
  currentTheme = signal('dark');

  // Charts
  lineSeries: LineChartSeries[] = [
    {
      name: 'Sprint A', color: '#6750A4',
      data: [
        { label: 'Seg', value: 3 }, { label: 'Ter', value: 7 },
        { label: 'Qua', value: 5 }, { label: 'Qui', value: 9 },
        { label: 'Sex', value: 6 }, { label: 'Sáb', value: 8 },
        { label: 'Dom', value: 10 },
      ],
    },
    {
      name: 'Sprint B', color: '#7D5260',
      data: [
        { label: 'Seg', value: 1 }, { label: 'Ter', value: 4 },
        { label: 'Qua', value: 6 }, { label: 'Qui', value: 3 },
        { label: 'Sex', value: 8 }, { label: 'Sáb', value: 5 },
        { label: 'Dom', value: 7 },
      ],
    },
  ];

  barData: BarChartDataPoint[] = [
    { label: 'Jan', value: 65 }, { label: 'Fev', value: 40 },
    { label: 'Mar', value: 85 }, { label: 'Abr', value: 50 },
    { label: 'Mai', value: 70 }, { label: 'Jun', value: 90 },
    { label: 'Jul', value: 45 },
  ];

  donutData: DonutChartSegment[] = [
    { label: 'Ready', value: 28, color: '#6750A4' },
    { label: 'WIP', value: 6, color: '#7D5260' },
    { label: 'Missing', value: 4, color: '#B3261E' },
  ];

  // Form Builder
  formResult = signal<Record<string, unknown> | null>(null);

  demoFormFields: FormField[] = [
    {
      key: 'name',
      type: 'text',
      label: 'Nome completo',
      placeholder: 'Ex: Israel Lucena',
      prefixIcon: 'person',
      validation: { required: true, minLength: 3 },
    },
    {
      key: 'email',
      type: 'email',
      label: 'Email',
      placeholder: 'email@exemplo.com',
      prefixIcon: 'mail',
      validation: { required: true, email: true },
    },
    {
      key: 'password',
      type: 'password',
      label: 'Palavra-passe',
      placeholder: 'Mínimo 8 caracteres',
      prefixIcon: 'lock',
      hint: 'Use letras, números e símbolos.',
      validation: { required: true, minLength: 8 },
    },
    {
      key: 'role',
      type: 'select',
      label: 'Função',
      placeholder: 'Escolhe a tua função',
      options: [
        { label: 'Frontend Developer', value: 'frontend' },
        { label: 'Backend Developer', value: 'backend' },
        { label: 'Designer', value: 'design' },
        { label: 'Product Manager', value: 'pm' },
      ],
      validation: { required: true },
    },
    {
      key: 'notifications',
      type: 'toggle',
      label: 'Receber notificações por email',
      defaultValue: true,
    },
    {
      key: 'terms',
      type: 'checkbox',
      label: 'Aceito os termos e condições',
      validation: { required: true },
    },
  ];

  onFormSubmit(event: FormSubmitEvent): void {
    if (event.isValid) {
      this.formResult.set(event.values);
      this.notif.show({ message: 'Conta criada com sucesso!', type: 'success', duration: 4000 });
    }
  }

  // ── Sprint 007 & 008 ──────────────────────────────────────────────────
  readonly flags = FeatureFlags;

  // ── Sprint 046 — Portfolio Roundup → trilogy section navigation ──
  onPortfolioRoundupDetail(key: 'yield' | 'fiscal' | 'compliance'): void {
    const targetId = {
      yield: 'portfolio-yield-overview',
      fiscal: 'portfolio-fiscal-summary',
      compliance: 'portfolio-compliance-matrix',
    }[key];
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ── Sprint 046 — Features page TOC quick-jump nav ──
  readonly tocSections: ReadonlyArray<{ id: string; label: string; flag?: keyof typeof FeatureFlags }> = [
    { id: 'feat-data-table', label: 'Data Table' },
    { id: 'feat-search', label: 'Search — Autocomplete' },
    { id: 'feat-charts', label: 'Charts — SVG puro' },
    { id: 'feat-empty-states', label: 'Empty States' },
    { id: 'feat-notifications', label: 'Notification System' },
    { id: 'feat-keyboard', label: 'Keyboard Shortcuts' },
    { id: 'feat-theme', label: 'Theme Switcher' },
    { id: 'feat-export', label: 'Export System' },
    { id: 'feat-voice', label: 'Voice Commands' },
    { id: 'feat-form-builder', label: 'Form Builder' },
    { id: 'feat-avatar', label: 'Avatar', flag: 'AVATAR' },
    { id: 'feat-tag-input', label: 'Tag Input', flag: 'TAG_INPUT' },
    { id: 'feat-stepper', label: 'Stepper', flag: 'STEPPER' },
    { id: 'feat-timeline', label: 'Timeline', flag: 'TIMELINE' },
    { id: 'feat-date-picker', label: 'Date Picker', flag: 'DATE_PICKER' },
    { id: 'feat-color-picker', label: 'Color Picker', flag: 'COLOR_PICKER' },
    { id: 'feat-data-table-v2', label: 'Data Table v2', flag: 'DATA_TABLE_V2' },
    { id: 'feat-widget-system', label: 'Widget System', flag: 'WIDGET_SYSTEM' },
    { id: 'feat-property-listing', label: 'LisboaRent — Property System', flag: 'PROPERTY_LISTING' },
    { id: 'feat-property-map', label: 'Property Map', flag: 'PROPERTY_MAP' },
    { id: 'feat-property-comparison', label: 'Property Comparison', flag: 'PROPERTY_COMPARISON' },
    { id: 'feat-paginator', label: 'Paginator', flag: 'PAGINATOR' },
    { id: 'feat-property-booking', label: 'Property Booking', flag: 'PROPERTY_BOOKING' },
    { id: 'feat-auth', label: 'Auth Module', flag: 'AUTH_MODULE' },
    { id: 'feat-user-profile', label: 'User Profile', flag: 'USER_PROFILE' },
    { id: 'feat-my-bookings', label: 'As Minhas Reservas', flag: 'MY_BOOKINGS' },
    { id: 'feat-my-favourites', label: 'Os Meus Favoritos', flag: 'MY_FAVOURITES' },
    { id: 'feat-manage-listings', label: 'Gerir Imóveis (Proprietário)', flag: 'MANAGE_LISTINGS' },
    { id: 'feat-add-property', label: 'Adicionar Imóvel', flag: 'ADD_PROPERTY' },
    { id: 'feat-messaging', label: 'Mensagens', flag: 'MESSAGING_MODULE' },
    { id: 'feat-notification-bell', label: 'Notification Bell', flag: 'NOTIFICATION_BELL' },
    { id: 'feat-global-search', label: 'Global Search', flag: 'GLOBAL_SEARCH' },
    { id: 'feat-reviews', label: 'Reviews Module', flag: 'REVIEWS_MODULE' },
    { id: 'payment', label: 'Payment / Checkout Flow', flag: 'PAYMENT_MODULE' },
    { id: 'landlord-analytics', label: 'Landlord Analytics Dashboard', flag: 'LANDLORD_ANALYTICS' },
    { id: 'i18n', label: 'Internacionalização (PT-PT / EN-GB)', flag: 'I18N_PT' },
    { id: 'admin-panel', label: 'Admin / Moderation Panel', flag: 'ADMIN_PANEL' },
    { id: 'error-pages', label: 'Error Pages', flag: 'ERROR_PAGES' },
    { id: 'ssr', label: 'Server-Side Rendering (SSR)', flag: 'SSR_MODULE' },
    { id: 'web-vitals', label: 'Core Web Vitals', flag: 'WEB_VITALS' },
    { id: 'availability-calendar', label: 'Property Availability Calendar', flag: 'AVAILABILITY_CALENDAR' },
    { id: 'booking-checkout', label: 'Booking Checkout Flow', flag: 'BOOKING_CONFIRMATION_FLOW' },
    { id: 'payment-gateway', label: 'Payment Gateway (Mock Stripe)', flag: 'PAYMENT_GATEWAY' },
    { id: 'payment-receipt', label: 'Payment Receipt', flag: 'PAYMENT_RECEIPT' },
    { id: 'landlord-revenue', label: 'Landlord Revenue Dashboard', flag: 'LANDLORD_REVENUE' },
    { id: 'tenant-dashboard', label: 'Tenant Dashboard', flag: 'TENANT_DASHBOARD' },
    { id: 'maintenance-module', label: 'Maintenance Module', flag: 'MAINTENANCE_MODULE' },
    { id: 'document-upload', label: 'Document Upload', flag: 'DOCUMENT_UPLOAD' },
    { id: 'lease-agreement-form', label: 'Lease Agreement Form', flag: 'LEASE_MODULE' },
    { id: 'lease-agreement-viewer', label: 'Lease Agreement Viewer', flag: 'LEASE_VIEWER' },
    { id: 'tenant-application-form', label: 'Tenant Application Form', flag: 'TENANT_APPLICATION' },
    { id: 'application-review', label: 'Application Review Panel', flag: 'APPLICATION_REVIEW' },
    { id: 'e-signature', label: 'Digital E-Signature Flow', flag: 'E_SIGNATURE_MODULE' },
    { id: 'application-pipeline', label: 'Application Pipeline Board', flag: 'APPLICATION_PIPELINE' },
    { id: 'notification-center', label: 'Notification Center', flag: 'NOTIFICATION_CENTER' },
    { id: 'rent-payment-portal', label: 'Rent Payment Portal', flag: 'RENT_PAYMENT_PORTAL' },
    { id: 'property-inspection', label: 'Property Inspection', flag: 'PROPERTY_INSPECTION' },
    { id: 'document-vault', label: 'Document Vault', flag: 'DOCUMENT_VAULT' },
    { id: 'viewing-scheduler', label: 'Viewing Scheduler', flag: 'VIEWING_SCHEDULER' },
    { id: 'lease-renewal', label: 'Lease Renewal', flag: 'LEASE_RENEWAL' },
    { id: 'rent-arrears', label: 'Rent Arrears Manager', flag: 'RENT_ARREARS' },
    { id: 'utility-bills', label: 'Utility Bills Tracker', flag: 'UTILITY_BILLS' },
    { id: 'portfolio-overview', label: 'Portfolio Overview', flag: 'PORTFOLIO_OVERVIEW' },
    { id: 'notification-preferences', label: 'Notification Preferences', flag: 'NOTIFICATION_PREFERENCES' },
    { id: 'yield-calculator', label: 'Yield Calculator', flag: 'YIELD_CALCULATOR' },
    { id: 'move-in-checklist', label: 'Move-In Checklist', flag: 'MOVE_IN_CHECKLIST' },
    { id: 'move-out-checklist', label: 'Move-Out Checklist', flag: 'MOVE_OUT_CHECKLIST' },
    { id: 'property-inventory', label: 'Property Inventory', flag: 'PROPERTY_INVENTORY' },
    { id: 'portfolio-tax-lifecycle', label: 'Portfolio Tax Lifecycle', flag: 'PORTFOLIO_TAX_LIFECYCLE_WIDGET' },
    { id: 'portfolio-lifecycle', label: 'Portfolio Operational Lifecycle', flag: 'PORTFOLIO_LIFECYCLE_WIDGET' },
    { id: 'property-transaction-cost-calculator', label: 'Property Transaction Cost Calculator', flag: 'PROPERTY_TRANSACTION_COST_CALCULATOR' },
    { id: 'mais-valias', label: 'Mais-Valias Imobiliárias Calculator', flag: 'MAIS_VALIAS_IMOBILIARIAS_CALCULATOR' },
    { id: 'aimi', label: 'AIMI Calculator', flag: 'AIMI_CALCULATOR' },
    { id: 'imt', label: 'IMT Calculator', flag: 'IMT_CALCULATOR' },
    { id: 'annual-tax-burden', label: 'Annual Property Tax Burden', flag: 'ANNUAL_TAX_BURDEN_AGGREGATOR' },
    { id: 'insurance-tracker', label: 'Insurance Tracker', flag: 'INSURANCE_TRACKER_CATALOG_WIRING' },
    { id: 'imi-calculator', label: 'IMI Calculator', flag: 'IMI_CALCULATOR' },
    { id: 'irs-categoria-f', label: 'IRS Categoria F Calculator', flag: 'IRS_CAT_F_CALCULATOR' },
    { id: 'credito-habitacao', label: 'Crédito Habitação Simulator', flag: 'CREDITO_HABITACAO_SIMULATOR' },
    { id: 'rent-escalation', label: 'Rent Escalation Calculator', flag: 'RENT_ESCALATION_CALCULATOR' },
    { id: 'rent-receipt', label: 'Rent Receipt Generator', flag: 'RENT_RECEIPT_GENERATOR' },
    { id: 'tax-statement', label: 'Tax Statement Generator', flag: 'TAX_STATEMENT_GENERATOR' },
    { id: 'deposit-return', label: 'Deposit Return Estimator', flag: 'DEPOSIT_RETURN_ESTIMATOR' },
    { id: 'energy-certificate', label: 'Energy Certificate Checker', flag: 'ENERGY_CERTIFICATE_CHECKER' },
    { id: 'communication-center', label: 'Communication Center', flag: 'COMMUNICATION_CENTER' },
    { id: 'portfolio-roundup', label: 'Portfolio Roundup', flag: 'PORTFOLIO_ROUNDUP' },
    { id: 'portfolio-yield-overview', label: 'Portfolio Yield Overview', flag: 'PORTFOLIO_YIELD_OVERVIEW' },
    { id: 'portfolio-fiscal-summary', label: 'Portfolio Fiscal Summary', flag: 'PORTFOLIO_FISCAL_SUMMARY' },
    { id: 'portfolio-compliance-matrix', label: 'Portfolio Compliance Matrix', flag: 'PORTFOLIO_COMPLIANCE_MATRIX' },
  ];

  readonly tocItems = computed(() =>
    this.tocSections.filter(item => !item.flag || (FeatureFlags as Record<string, boolean>)[item.flag]),
  );

  scrollToSection(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ── Sprint 008 — DataTableV2 ──
  readonly dtv2Columns: DataTableV2Column<User>[] = [
    { key: 'id',     label: '#',      width: '60px', align: 'center' },
    { key: 'name',   label: 'Name',   sortable: true },
    { key: 'role',   label: 'Role',   sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'joined', label: 'Joined', sortable: true },
  ];

  readonly dtv2BulkActions: DataTableV2BulkAction[] = [
    { id: 'export',  label: 'Export',  icon: 'download' },
    { id: 'archive', label: 'Archive', icon: 'archive'  },
    { id: 'delete',  label: 'Delete',  icon: 'delete',  variant: 'danger' },
  ];

  avatarGroupItems = [
    { name: 'Israel Lucena', online: true },
    { name: 'Luana Silva', online: true },
    { name: 'Samuel Lucena', online: false },
    { name: 'Davi Costa' },
    { name: 'Eduardo Lucena' },
  ];

  techSuggestions = [
    'Angular', 'TypeScript', 'JavaScript', 'RxJS', 'Node.js',
    'NestJS', 'GraphQL', 'SCSS', 'Firebase', 'PostgreSQL',
  ];

  stepperSteps: StepperStep[] = [
    { label: 'Cart', icon: 'shopping_cart' },
    { label: 'Shipping', icon: 'local_shipping' },
    { label: 'Payment', icon: 'payment' },
    { label: 'Confirm', icon: 'check_circle' },
  ];
  currentStep = signal(0);

  onStepChange(e: StepChangeEvent): void { this.currentStep.set(e.currentIndex); }
  onStepFinish(): void {
    this.notif.show({ message: '🎉 Order placed!', type: 'success', duration: 3000 });
    this.currentStep.set(0);
  }

  timelineItems: TimelineItem[] = [
    { title: 'Sprint 007 launched', description: 'Avatar, Tag Input, Stepper, Timeline, Date Picker, Color Picker.', date: 'Mar 4, 2026', icon: 'rocket_launch', color: 'primary', active: true },
    { title: 'Sprint 006 — Form Builder', description: 'Schema-driven forms with validation.', date: 'Feb 25, 2026', icon: 'dynamic_form', color: 'success' },
    { title: 'Sprint 005 — Charts', description: 'SVG charts, Export toolbar, Voice widget.', date: 'Feb 18, 2026', icon: 'bar_chart' },
    { title: 'Sprint 001 — Foundation', description: 'Button, Input, Card, Dialog, Chip.', date: 'Jan 2026', icon: 'flag' },
  ];

  ngOnInit(): void {
    this.shortcuts.register({ id: 'help', keys: '?', description: 'Mostrar ajuda', category: 'Geral', handler: () => this.shortcuts.toggleHelp() });
    this.shortcuts.register({ id: 'go-dashboard', keys: 'g+d', description: 'Ir para Dashboard', category: 'Navegação', handler: () => {} });
    this.shortcuts.register({ id: 'go-components', keys: 'g+c', description: 'Ir para Components', category: 'Navegação', handler: () => {} });
    this.shortcuts.register({ id: 'go-settings', keys: 'g+s', description: 'Ir para Settings', category: 'Navegação', handler: () => {} });
    this.shortcuts.register({ id: 'open-search', keys: 'ctrl+k', description: 'Abrir pesquisa', category: 'Geral', handler: () => {} });
  }

  ngOnDestroy(): void {
    // shortcuts clean themselves up when component destroys
  }

  onSearch(query: string): void {
    this.searchLoading.set(true);
    setTimeout(() => {
      this.searchResults.set(
        query.length > 0
          ? this.allResults.filter(r =>
              r.label.toLowerCase().includes(query.toLowerCase())
            )
          : []
      );
      this.searchLoading.set(false);
    }, 300);
  }

  onSearchSelect(result: SearchResult): void {
    this.lastSelected.set(result.label);
    this.searchResults.set([]);
  }

  notify(type: 'info' | 'success' | 'warning' | 'error'): void {
    const messages = {
      info: 'Isto é uma notificação informativa!',
      success: 'Operação concluída com sucesso! ✅',
      warning: 'Atenção: verifica os dados antes de continuar.',
      error: 'Ocorreu um erro. Tenta de novo.',
    };
    this.notif.show({ message: messages[type], type, duration: 3000 });
  }

  setTheme(theme: string): void {
    if (theme === 'light') this.themeService.setMode('light');
    else if (theme === 'dark') this.themeService.setMode('dark');
    else this.themeService.setPalette(theme);
    this.currentTheme.set(theme);
  }

  openShortcuts(): void {
    this.shortcuts.toggleHelp();
  }

  // ── Sprint 010 — Property Card ─────────────────────────────────
  readonly sampleProperties: PropertyData[] = [
    {
      id: 's1',
      title: 'Apartamento T2 renovado em Príncipe Real',
      location: 'Príncipe Real, Lisboa',
      priceMonthly: 1450,
      bedrooms: 2,
      bathrooms: 1,
      areaSqm: 78,
      type: 'apartment',
      imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&auto=format&fit=crop',
      badges: ['available', 'verified'],
      availableFrom: '1 Abr 2026',
    },
    {
      id: 's2',
      title: 'Penthouse com Terraço — Vista Tejo',
      location: 'Mouraria, Lisboa',
      priceMonthly: 3200,
      bedrooms: 3,
      bathrooms: 2,
      areaSqm: 142,
      type: 'penthouse',
      imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&auto=format&fit=crop',
      badges: ['featured', 'new'],
      availableFrom: '15 Mar 2026',
    },
    {
      id: 's3',
      title: 'Estúdio moderno — Metro Intendente',
      location: 'Intendente, Lisboa',
      priceMonthly: 750,
      bedrooms: 0,
      bathrooms: 1,
      areaSqm: 35,
      type: 'studio',
      badges: ['new'],
      availableFrom: '1 Mar 2026',
    },
  ];

  onPropertyClick(property: PropertyData): void {
    if (FeatureFlags.PROPERTY_DETAIL_VIEW) {
      this.selectedProperty.set(property);
      this.propertyResource.select(property.id);
    } else {
      this.notif.show({
        message: `🏠 ${property.title} — ${new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(property.priceMonthly)}/mês`,
        type: 'info',
        duration: 3000,
      });
    }
  }

  clearSelectedProperty(): void {
    this.selectedProperty.set(null);
    this.propertyResource.select(null);
  }

  onPropertyDetailContact(property: PropertyData): void {
    this.notif.show({
      message: `📩 Mensagem enviada para proprietário de "${property.title}"`,
      type: 'success',
      duration: 3000,
    });
  }

  onPropertyDetailSchedule(property: PropertyData): void {
    this.notif.show({
      message: `📅 Pedido de visita enviado para "${property.title}"`,
      type: 'info',
      duration: 3000,
    });
  }

  onPropertyFav(event: { property: PropertyData; isFavourited: boolean }): void {
    // Sync with FavouritesService
    if (event.isFavourited) {
      this.favourites.add(event.property.id);
    } else {
      this.favourites.remove(event.property.id);
    }
    this.notif.show({
      message: event.isFavourited
        ? `❤️ "${event.property.title}" adicionado aos favoritos`
        : `🤍 "${event.property.title}" removido dos favoritos`,
      type: 'success',
      duration: 2500,
    });
  }

  onFilterChange(filter: PropertyFilterState): void {
    this.activeFilter.set(filter);
  }

  onFilterReset(): void {
    this.activeFilter.set(null);
    this.notif.show({ message: 'Filtros limpos', type: 'info', duration: 1500 });
  }

  isFavourited(id: string | number): boolean {
    return this.favourites.isFavourited(id);
  }

  // ── Sprint 013 handlers ─────────────────────────────────────────

  onMapMarkerClick(property: PropertyData): void {
    this.lastMapClick.set(property);
  }

  onRemoveFromComparison(id: string | number): void {
    const set = new Set(this.removedFromComparison());
    set.add(id);
    this.removedFromComparison.set(set);
    this.notif.show({ message: 'Removido da comparação', type: 'info', duration: 1500 });
  }

  onPaginatorChange(event: PaginatorPageEvent): void {
    this.paginatorPageSize.set(event.pageSize);
  }

  // ── Sprint 014 — Property Booking ──────────────────────────────

  readonly bookingProperty = signal<PropertyData | null>(null);

  openBooking(property: PropertyData): void {
    this.bookingProperty.set(property);
  }

  closeBooking(): void {
    this.bookingProperty.set(null);
  }

  onBookingSubmit(event: BookingSubmitEvent): void {
    this.notif.show({
      message: `✅ ${event.form.bookingType === 'visit' ? 'Visita agendada' : 'Mensagem enviada'} para "${event.property.title}"`,
      type: 'success',
      duration: 4000,
    });
  }

  // ── Sprint 016 — User Profile ──────────────────────────────────

  readonly mockTenant = signal<AuthUser>({
    id: 'u1',
    name: 'Israel Lucena',
    email: 'israel@lisboarent.pt',
    role: 'tenant',
  });

  readonly mockLandlord = signal<AuthUser>({
    id: 'u2',
    name: 'Luana Silva',
    email: 'luana@lisboarent.pt',
    role: 'landlord',
  });

  readonly tenantStats = signal<UserProfileStats>({ bookings: 5, favourites: 12 });
  readonly landlordStats = signal<UserProfileStats>({ bookings: 2, favourites: 4, listings: 8 });

  onEditProfile(): void {
    this.notif.show({ message: '✏️ Editar perfil — em breve!', type: 'info', duration: 2000 });
  }

  onProfileLogout(): void {
    this.notif.show({ message: '👋 Sessão terminada.', type: 'success', duration: 2000 });
  }

  // ── Sprint 016 — My Bookings ───────────────────────────────────

  readonly mockBookings: BookingRecord[] = [
    {
      id: 'b1',
      propertyTitle: 'Apartamento T2 renovado em Príncipe Real',
      propertyLocation: 'Príncipe Real, Lisboa',
      propertyImageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&auto=format&fit=crop',
      date: '15 Mar 2026',
      time: '14:30',
      status: 'confirmed',
      type: 'visit',
      priceMonthly: 1450,
    },
    {
      id: 'b2',
      propertyTitle: 'Penthouse com Terraço — Vista Tejo',
      propertyLocation: 'Mouraria, Lisboa',
      date: '18 Mar 2026',
      status: 'pending',
      type: 'inquiry',
      priceMonthly: 3200,
    },
    {
      id: 'b3',
      propertyTitle: 'Estúdio moderno — Metro Intendente',
      propertyLocation: 'Intendente, Lisboa',
      date: '5 Mar 2026',
      time: '10:00',
      status: 'completed',
      type: 'visit',
      priceMonthly: 750,
    },
    {
      id: 'b4',
      propertyTitle: 'Moradia T3 com jardim — Cascais',
      propertyLocation: 'Cascais, Lisboa',
      date: '1 Mar 2026',
      status: 'cancelled',
      type: 'inquiry',
      priceMonthly: 2800,
    },
  ];

  onCancelBooking(booking: BookingRecord): void {
    this.notif.show({ message: `❌ Reserva cancelada: "${booking.propertyTitle}"`, type: 'warning', duration: 3000 });
  }

  onViewBooking(booking: BookingRecord): void {
    this.notif.show({ message: `📋 Ver detalhes: "${booking.propertyTitle}"`, type: 'info', duration: 2000 });
  }

  onRemoveFav(prop: PropertyData): void {
    this.favourites.remove(prop.id);
    this.notif.show({ message: `🤍 Removido dos favoritos: "${prop.title}"`, type: 'info', duration: 2000 });
  }

  // ── Sprint 017 — Manage Listings ───────────────────────────────

  readonly showAddProperty = signal(false);

  readonly mockListings: LandlordListing[] = [
    {
      id: 'l1',
      title: 'Apartamento T2 renovado em Príncipe Real',
      location: 'Príncipe Real, Lisboa',
      priceMonthly: 1450,
      bedrooms: 2,
      bathrooms: 1,
      areaSqm: 78,
      type: 'apartment',
      imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&auto=format&fit=crop',
      badges: ['available'],
      availableFrom: '1 Abr 2026',
      status: 'active',
      inquiries: 7,
      visits: 3,
      listedDate: '15 Fev 2026',
    },
    {
      id: 'l2',
      title: 'Penthouse com Terraço — Vista Tejo',
      location: 'Mouraria, Lisboa',
      priceMonthly: 3200,
      bedrooms: 3,
      bathrooms: 2,
      areaSqm: 142,
      type: 'penthouse',
      imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&auto=format&fit=crop',
      badges: ['featured'],
      availableFrom: '1 Mar 2026',
      status: 'rented',
      inquiries: 24,
      visits: 9,
      listedDate: '1 Jan 2026',
    },
    {
      id: 'l3',
      title: 'Estúdio moderno — Metro Intendente',
      location: 'Intendente, Lisboa',
      priceMonthly: 750,
      bedrooms: 0,
      bathrooms: 1,
      areaSqm: 35,
      type: 'studio',
      badges: [],
      availableFrom: '1 Mar 2026',
      status: 'paused',
      inquiries: 2,
      visits: 1,
      listedDate: '20 Fev 2026',
    },
  ];

  onEditListing(listing: LandlordListing): void {
    this.notif.show({ message: `✏️ Editar: "${listing.title}"`, type: 'info', duration: 2000 });
  }

  onPauseListing(listing: LandlordListing): void {
    this.notif.show({ message: `⏸️ Pausado: "${listing.title}"`, type: 'warning', duration: 2500 });
  }

  onActivateListing(listing: LandlordListing): void {
    this.notif.show({ message: `▶️ Reactivado: "${listing.title}"`, type: 'success', duration: 2500 });
  }

  onDeleteListing(listing: LandlordListing): void {
    this.notif.show({ message: `🗑️ Removido: "${listing.title}"`, type: 'error', duration: 2500 });
  }

  onPropertyFormSubmit(form: NewPropertyForm): void {
    this.showAddProperty.set(false);
    this.notif.show({ message: `🏠 Imóvel "${form.title}" publicado com sucesso!`, type: 'success', duration: 4000 });
  }

  // ── Sprint 015 — Auth ───────────────────────────────────────────

  readonly authView = signal<'login' | 'register' | null>(null);

  openAuthLogin(): void { this.authView.set('login'); }
  openAuthRegister(): void { this.authView.set('register'); }
  closeAuth(): void { this.authView.set(null); }

  onLoginSuccess(): void {
    this.closeAuth();
    this.notif.show({ message: '👋 Login realizado com sucesso!', type: 'success', duration: 3000 });
  }

  onRegisterSuccess(): void {
    this.notif.show({ message: '🎉 Conta criada com sucesso!', type: 'success', duration: 3000 });
  }

  // ── Sprint 018 — Messaging & Notifications ──────────────────────

  readonly messagingService = inject(MessagingService);
  readonly notificationService = inject(NotificationBellService);

  readonly activeThread = computed(() => this.messagingService.activeThread());

  onThreadSelect(thread: MessageThread): void {
    this.messagingService.openThread(thread.id);
  }

  onMessageSend(text: string): void {
    const thread = this.activeThread();
    if (!thread) return;
    this.messagingService.sendMessage(thread.id, text);
  }

  onNotificationClicked(notif: import('@israel-ui/core').AppNotification): void {
    this.notif.show({ message: `🔔 ${notif.title}`, type: 'info', duration: 3000 });
  }

  // ── Sprint 019 — Global Search ──────────────────────────────────────────────
  readonly searchService = inject(PropertySearchService);
  readonly globalSearchLog = signal('— sem pesquisa ainda —');

  // ── Sprint 019 — Reviews Module ─────────────────────────────────────────────
  readonly sampleReviews: PropertyReview[] = [
    {
      id: 'r1', authorName: 'Maria João Ferreira', rating: 5,
      body: 'Apartamento fantástico no coração do Chiado. A localização é perfeita — a pé de tudo. O senhorio é muito atencioso e respondeu sempre rapidamente. Recomendo vivamente!',
      date: '2026-02-14', verified: true,
      landlordReply: 'Obrigado, Maria João! Foi um prazer tê-la como inquilina. Espero que volte a Lisboa em breve!',
    },
    {
      id: 'r2', authorName: 'Pedro Alves', rating: 4,
      body: 'Muito bom apartamento. Espaçoso, luminoso e com boas vistas. O único ponto negativo foi um pequeno problema com a canalização que demorou uns dias a resolver.',
      date: '2026-01-28', verified: true,
    },
    {
      id: 'r3', authorName: 'Sophie Martin', rating: 5,
      body: 'Incrível! Fiquei 3 meses e não queria sair. O bairro é tranquilo mas animado, transporte público excelente.',
      date: '2025-12-10', verified: false,
    },
    {
      id: 'r4', authorName: 'Carlos Mendes', rating: 3,
      body: 'Razoável. A localização é boa mas o apartamento precisa de algumas renovações. A cozinha é pequena e os electrodomésticos são antigos.',
      date: '2025-11-05', verified: true,
    },
    {
      id: 'r5', authorName: 'Ana Ribeiro', rating: 5,
      body: 'Adorei! Tudo conforme descrito. Muito limpo, bem equipado e o senhorio foi super simpático.',
      date: '2025-10-20', verified: true,
    },
    {
      id: 'r6', authorName: 'João Costa', rating: 2,
      body: 'Infelizmente não correspondeu às expectativas. Havia humidade numa das paredes e o aquecimento central não funcionava bem no Inverno.',
      date: '2025-09-15', verified: false,
      landlordReply: 'Pedimos desculpa pelos inconvenientes. O problema foi resolvido com obras realizadas em Outubro.',
    },
  ];

  onGlobalSearchSelect(event: GlobalSearchSelectEvent): void {
    this.globalSearchLog.set(`Seleccionado: ${event.suggestion.title} (€${event.suggestion.priceMonthly}/mês)`);
    this.notif.show({ message: `🏠 ${event.suggestion.title}`, type: 'success', duration: 3000 });
  }

  onGlobalSearchSubmit(event: GlobalSearchSubmitEvent): void {
    this.globalSearchLog.set(`Pesquisa: "${event.query}" → ${event.count} resultado(s)`);
    this.notif.show({ message: `🔍 ${event.count} resultado(s) para "${event.query}"`, type: 'info', duration: 3000 });
  }

  // ── Sprint 020 — Payment Flow ────────────────────────────────────────────────

  readonly paymentSummary: BookingPaymentSummary = {
    propertyTitle: 'Apartamento T2 no Chiado',
    propertyAddress: 'Rua do Alecrim 45, Lisboa',
    checkIn: '2026-04-01',
    months: 6,
    currency: 'EUR',
    depositAmount: 1200,
    total: 8200,
    lineItems: [
      { label: 'Renda mensal × 6 meses', amount: 7200, type: 'charge' },
      { label: 'Taxa de serviço LisboaRent', amount: 200, type: 'fee' },
      { label: 'Depósito de garantia (1 mês)', amount: 1200, type: 'deposit' },
      { label: 'Desconto de longa-duração (5%)', amount: 400, type: 'discount' },
    ],
  };

  readonly bookingConfirmed: BookingConfirmationData = {
    bookingRef: 'LR-2026-CH045-7F3',
    status: 'confirmed',
    propertyTitle: 'Apartamento T2 no Chiado',
    propertyAddress: 'Rua do Alecrim 45, Lisboa',
    checkIn: '2026-04-01',
    landlordName: 'António Ferreira',
    landlordPhone: '+351 912 345 678',
    total: 8200,
    currency: 'EUR',
  };

  readonly bookingPending: BookingConfirmationData = {
    ...this.bookingConfirmed,
    bookingRef: 'LR-2026-CH045-7F4',
    status: 'pending',
    message: 'Transferência bancária a aguardar confirmação (1–2 dias úteis).',
  };

  onPaymentSubmit(event: PaymentSubmitEvent): void {
    this.notif.show({ message: `💳 Pagamento submetido via ${event.form.method}`, type: 'success', duration: 4000 });
  }

  // ── Sprint 021 — Admin Panel ─────────────────────────────────────────────

  readonly adminInquiries: AdminInquiry[] = [
    {
      id: 'i1', tenantName: 'Maria João Ferreira', tenantEmail: 'maria@example.com',
      propertyTitle: 'Apartamento T2 no Chiado', propertyId: 'p1',
      message: 'Olá! Estou interessada no apartamento. Seria possível agendar uma visita para o próximo fim de semana?',
      receivedAt: '2026-03-14T10:30:00Z', status: 'new', unread: true,
    },
    {
      id: 'i2', tenantName: 'Pedro Alves', tenantEmail: 'pedro.alves@email.pt',
      propertyTitle: 'Studio em Alfama', propertyId: 'p2',
      message: 'Bom dia. O estúdio ainda está disponível? Tenho interesse em arrendar a partir de Abril.',
      receivedAt: '2026-03-13T14:15:00Z', status: 'replied', unread: false,
    },
    {
      id: 'i3', tenantName: 'Sophie Martin', tenantEmail: 'sophie.martin@paris.fr',
      propertyTitle: 'Moradia T3 na Ajuda', propertyId: 'p3',
      message: 'Hi, I am a French expat moving to Lisbon in May. I would love to visit this property.',
      receivedAt: '2026-03-12T09:00:00Z', status: 'new', unread: true,
    },
  ];

  readonly adminBookings: AdminBooking[] = [
    {
      id: 'ab1', tenantName: 'Maria João Ferreira', tenantEmail: 'maria@example.com',
      propertyTitle: 'Apartamento T2 no Chiado', propertyId: 'p1',
      bookingType: 'visit', requestedDate: '2026-03-22',
      status: 'pending_approval', submittedAt: '2026-03-14T11:00:00Z',
      notes: 'Prefere visita entre as 14h e as 17h.',
    },
    {
      id: 'ab2', tenantName: 'Sophie Martin', tenantEmail: 'sophie.martin@paris.fr',
      propertyTitle: 'Studio em Alfama', propertyId: 'p2',
      bookingType: 'rental', requestedDate: '2026-05-01',
      durationMonths: 12, monthlyRent: 850, currency: 'EUR',
      status: 'approved', submittedAt: '2026-03-12T09:30:00Z',
    },
  ];

  readonly adminReviews: AdminReview[] = [
    {
      id: 'ar1', authorName: 'Maria João Ferreira',
      propertyTitle: 'Apartamento T2 no Chiado', propertyId: 'p1',
      rating: 5,
      body: 'Apartamento fantástico! Senhorio muito atencioso e rápido a resolver problemas. Recomendo vivamente.',
      submittedAt: '2026-03-10T08:00:00Z', status: 'pending', flagged: false, landlordReplied: false,
    },
    {
      id: 'ar2', authorName: 'João Costa',
      propertyTitle: 'Studio em Alfama', propertyId: 'p2',
      rating: 2,
      body: 'O apartamento tinha humidade e o aquecimento não funcionava. Muito dececionante para o preço pedido.',
      submittedAt: '2026-03-08T14:30:00Z', status: 'pending', flagged: true, landlordReplied: true,
    },
  ];

  readonly adminProperties: AdminProperty[] = [
    {
      id: 'p1', title: 'Apartamento T2 no Chiado', location: 'Rua do Alecrim 45, Lisboa',
      landlordName: 'António Ferreira', landlordEmail: 'antonio@lisboarent.pt',
      monthlyRent: 1200, currency: 'EUR', status: 'active',
      listedAt: '2026-01-15', inquiryCount: 34, bookingCount: 8, viewCount: 1420,
    },
    {
      id: 'p2', title: 'Studio em Alfama', location: 'Beco do Espírito Santo 8, Lisboa',
      landlordName: 'Luísa Rodrigues', landlordEmail: 'luisa@lisboarent.pt',
      monthlyRent: 850, currency: 'EUR', status: 'pending_review',
      listedAt: '2026-03-12', inquiryCount: 4, bookingCount: 1, viewCount: 120,
    },
    {
      id: 'p3', title: 'Moradia T3 na Ajuda', location: 'Calçada da Ajuda 120, Lisboa',
      landlordName: 'Miguel Santos', landlordEmail: 'miguel@lisboarent.pt',
      monthlyRent: 1600, currency: 'EUR', status: 'paused',
      listedAt: '2026-02-01', inquiryCount: 8, bookingCount: 2, viewCount: 320,
    },
  ];

  // ── Sprint 021 — i18n ────────────────────────────────────────────────────

  readonly i18n = inject(I18nService);

  // Sprint 023 — HTTP Error Service (signal-based error state)
  readonly httpErrorService = inject(HttpErrorService);

  readonly i18nDemoKeys = [
    'nav.search', 'nav.bookings', 'nav.messages', 'nav.profile', 'nav.admin',
    'property.contact', 'property.schedule', 'booking.status.confirmed',
    'booking.status.pending', 'auth.login.title', 'auth.register.title',
    'payment.title', 'payment.submit', 'confirmation.status.confirmed',
    'admin.tab.inquiries', 'admin.tab.reviews', 'error.generic',
    'action.save', 'action.cancel', 'action.loading',
  ];

  translate(key: string): string {
    return this.i18n.t(key);
  }

  onAdminInquiryAction(ev: AdminInquiryActionEvent): void {
    const labels: Record<string, string> = { reply: '✉️ Responder', archive: '📁 Arquivar', mark_read: '✅ Lido' };
    this.notif.show({ message: `${labels[ev.action] ?? ev.action}: "${ev.inquiry.tenantName}"`, type: 'info', duration: 2500 });
  }

  onAdminBookingAction(ev: AdminBookingActionEvent): void {
    const labels: Record<string, string> = { approve: '✅ Aprovado', reject: '❌ Rejeitado', cancel: '🚫 Cancelado' };
    this.notif.show({ message: `${labels[ev.action] ?? ev.action}: ${ev.booking.tenantName}`, type: ev.action === 'approve' ? 'success' : 'warning', duration: 3000 });
  }

  onAdminReviewAction(ev: AdminReviewActionEvent): void {
    const labels: Record<string, string> = { approve: '✅ Aprovada', reject: '❌ Rejeitada', flag: '🚩 Sinalizada' };
    this.notif.show({ message: `${labels[ev.action] ?? ev.action}: review de ${ev.review.authorName}`, type: 'info', duration: 2500 });
  }

  onAdminPropertyAction(ev: AdminPropertyActionEvent): void {
    const labels: Record<string, string> = { activate: '▶️ Activada', pause: '⏸️ Pausada', approve: '✅ Aprovada', reject: '❌ Rejeitada' };
    this.notif.show({ message: `${labels[ev.action] ?? ev.action}: "${ev.property.title}"`, type: 'success', duration: 3000 });
  }

  // ── Sprint 027 — Availability Calendar ──────────────────────────────────────

  private addDays(d: Date, n: number): Date {
    const r = new Date(d);
    r.setDate(r.getDate() + n);
    return r;
  }

  readonly demoBookedDates = computed<Array<{ start: Date; end: Date }>>(() => {
    const today = new Date();
    return [
      { start: this.addDays(today, 4),  end: this.addDays(today, 7) },
      { start: this.addDays(today, 15), end: this.addDays(today, 19) },
      { start: this.addDays(today, 28), end: this.addDays(today, 33) },
    ];
  });

  onAvailabilityRangeSelected(range: { start: Date; end: Date }): void {
    const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    this.notif.show({ message: `📅 Range selected: ${fmt(range.start)} → ${fmt(range.end)}`, type: 'info', duration: 3000 });
  }

  onAvailabilityInquiry(range: { start: Date; end: Date }): void {
    const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const nights = Math.round((range.end.getTime() - range.start.getTime()) / 86_400_000);
    this.notif.show({ message: `🔍 Inquiry requested: ${fmt(range.start)} → ${fmt(range.end)} (${nights} nights)`, type: 'success', duration: 4000 });
  }

  // ── Sprint 028 — Booking Checkout Flow ───────────────────────────────────────

  readonly checkoutDemoOpen = signal(false);

  readonly checkoutDemoProperty = computed(() => ({
    id: 'demo-checkout-028',
    title: 'Apartamento T2 — Príncipe Real',
    location: 'Príncipe Real, Lisboa',
    priceMonthly: 1650,
    beds: 2,
    baths: 1,
    area: 75,
    imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&q=80',
    type: 'apartment' as const,
    available: true,
  }));

  readonly checkoutDemoRange = computed(() => {
    const today = new Date();
    return {
      start: this.addDays(today, 7),
      end:   this.addDays(today, 14),
    };
  });

  openCheckoutDemo(): void {
    this.checkoutDemoOpen.set(true);
  }

  onCheckoutComplete(ev: { step: string; confirmation: { bookingRef: string; status: string } }): void {
    this.checkoutDemoOpen.set(false);
    this.notif.show({
      message: `✅ Checkout completo! Ref: ${ev.confirmation.bookingRef} — ${ev.confirmation.status}`,
      type: 'success',
      duration: 5000,
    });
  }

  // ── Sprint 029 — Payment Gateway ─────────────────────────────────────────────

  private readonly paymentService = inject(PaymentService);
  readonly paymentStatus = computed<PaymentStatus>(() => this.paymentService.status());

  // ── Sprint 030 — Payment Receipt ──────────────────────────────────────────────

  private readonly invoiceService = inject(InvoiceService);

  /** Sample invoice displayed in the receipt demo */
  readonly sampleInvoice = computed<Invoice>(() => ({
    invoiceRef: 'INV-2026-0001',
    issuedAt: new Date().toISOString(),
    dueDate: new Date().toISOString(),
    status: 'paid' as const,
    paymentIntentId: 'pi_mock_demo12345',
    propertyTitle: 'Apartamento T2 — Bairro Alto',
    propertyAddress: 'Rua do Norte, 42, 1200-000 Lisboa',
    tenantName: 'Maria Santos',
    landlordName: 'João Silva',
    bookingRef: 'LR-2026-0042',
    checkIn: '2026-04-01',
    checkOut: '2026-05-01',
    lineItems: [
      { description: 'Arrendamento — Apartamento T2 — Bairro Alto', quantity: 1, unitPrice: 1063.60, total: 1063.60 },
      { description: 'Taxa de limpeza', quantity: 1, unitPrice: 40.00, total: 40.00 },
      { description: 'Taxa de serviço (5%)', quantity: 1, unitPrice: 60.00, total: 60.00 },
    ],
    subtotal: 1100.00,
    taxRate: 0.06,
    taxAmount: 63.82,
    total: 1200.00,
    currency: 'EUR',
    pdfUrl: 'https://api.lisboarent.pt/invoices/pi_mock_demo12345.pdf',
  }));

  // ── Sprint 020 — Landlord Analytics ─────────────────────────────────────────

  readonly occupancySummary: OccupancySummary = {
    propertyId: 'p1',
    propertyTitle: 'Apartamento T2 no Chiado',
    yearlyAverage: 87,
    data: [
      { month: 'Jan', occupancyRate: 100, occupied: true },
      { month: 'Fev', occupancyRate: 100, occupied: true },
      { month: 'Mar', occupancyRate: 100, occupied: true },
      { month: 'Abr', occupancyRate: 67,  occupied: true },
      { month: 'Mai', occupancyRate: 0,   occupied: false },
      { month: 'Jun', occupancyRate: 100, occupied: true },
      { month: 'Jul', occupancyRate: 100, occupied: true },
      { month: 'Ago', occupancyRate: 100, occupied: true },
      { month: 'Set', occupancyRate: 100, occupied: true },
      { month: 'Out', occupancyRate: 100, occupied: true },
      { month: 'Nov', occupancyRate: 100, occupied: true },
      { month: 'Dez', occupancyRate: 77,  occupied: true },
    ],
  };

  readonly revenueSummary: RevenueSummary = {
    currency: 'EUR',
    totalRevenue: 14400,
    totalExpenses: 3100,
    netProfit: 11300,
    growthPercent: 12,
    data: [
      { month: 'Jan', revenue: 1200, expenses: 250, net: 950 },
      { month: 'Fev', revenue: 1200, expenses: 400, net: 800 },
      { month: 'Mar', revenue: 1200, expenses: 200, net: 1000 },
      { month: 'Abr', revenue: 800,  expenses: 300, net: 500 },
      { month: 'Mai', revenue: 0,    expenses: 600, net: -600 },
      { month: 'Jun', revenue: 1200, expenses: 200, net: 1000 },
      { month: 'Jul', revenue: 1200, expenses: 250, net: 950 },
      { month: 'Ago', revenue: 1200, expenses: 150, net: 1050 },
      { month: 'Set', revenue: 1200, expenses: 250, net: 950 },
      { month: 'Out', revenue: 1200, expenses: 200, net: 1000 },
      { month: 'Nov', revenue: 1200, expenses: 300, net: 900 },
      { month: 'Dez', revenue: 900,  expenses: 300, net: 600 },
    ],
  };

  readonly analyticsListings: ListingStats[] = [
    {
      propertyId: 'p1',
      propertyTitle: 'Apartamento T2 no Chiado',
      propertyAddress: 'Rua do Alecrim 45, Lisboa',
      status: 'occupied',
      monthlyRent: 1200,
      currency: 'EUR',
      occupancyRate: 87,
      totalViews: 1420,
      totalInquiries: 34,
      activeBookings: 1,
      lastActivity: '2026-03-10',
      rating: 4.7,
      reviewCount: 12,
    },
    {
      propertyId: 'p2',
      propertyTitle: 'Studio em Alfama',
      propertyAddress: 'Beco do Espírito Santo 8, Lisboa',
      status: 'vacant',
      monthlyRent: 850,
      currency: 'EUR',
      occupancyRate: 62,
      totalViews: 780,
      totalInquiries: 21,
      activeBookings: 0,
      lastActivity: '2026-03-01',
      rating: 4.2,
      reviewCount: 7,
    },
    {
      propertyId: 'p3',
      propertyTitle: 'Moradia T3 na Ajuda',
      propertyAddress: 'Calçada da Ajuda 120, Lisboa',
      status: 'maintenance',
      monthlyRent: 1600,
      currency: 'EUR',
      occupancyRate: 45,
      totalViews: 320,
      totalInquiries: 8,
      activeBookings: 0,
      lastActivity: '2026-02-20',
    },
  ];
}
