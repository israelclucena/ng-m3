import '@material/web/tabs/tabs.js';
import '@material/web/tabs/primary-tab.js';
import '@material/web/tabs/secondary-tab.js';
import '@material/web/icon/icon.js';
import {
  AfterViewInit,
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  input,
  output,
  viewChild,
} from '@angular/core';

export type TabVariant = 'primary' | 'secondary';

/**
 * IU Tabs — Angular wrapper over @material/web tabs.
 *
 * Usage:
 *   <iu-tabs variant="primary" [activeTabIndex]="0" (change)="onTab($event)">
 *     <md-primary-tab>Home</md-primary-tab>
 *     <md-primary-tab>Settings</md-primary-tab>
 *   </iu-tabs>
 */
@Component({
  selector: 'iu-tabs',
  standalone: true,
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class TabsComponent implements AfterViewInit {
  /** primary uses md-primary-tab, secondary uses md-secondary-tab */
  variant = input<TabVariant>('primary');

  /**
   * Index of the active tab. Until the person picks one, it also holds for tabs
   * that are added later.
   */
  activeTabIndex = input<number>(0);

  /** Emits the new active tab index on change */
  // eslint-disable-next-line @angular-eslint/no-output-native -- `change` é API pública; renomear quebra quem já usa `(change)`
  change = output<number>();

  tabsRef = viewChild<ElementRef>('tabsEl');

  /** `activeTabIndex` ainda não achou a aba dele. */
  private pending = true;
  private syncing = false;

  constructor() {
    // `md-tabs` ignora um índice sem aba. Se as abas chegam depois, tenta de novo.
    afterRenderEffect(() => {
      this.activeTabIndex();
      this.pending = true;
      void this.activatePending();
    });
    afterRenderEffect((onCleanup) => {
      const el = this.tabsRef()?.nativeElement;
      if (!el) return;
      const observer = new MutationObserver(() => void this.activatePending());
      observer.observe(el, { childList: true });
      onCleanup(() => observer.disconnect());
    });
  }

  private async activatePending(): Promise<void> {
    const el = this.tabsRef()?.nativeElement;
    await el?.updateComplete;
    // Uma aba nova só é reconhecida pelo `md-tabs` depois que se desenha.
    await Promise.all(Array.from<{ updateComplete?: Promise<unknown> }>(el?.children ?? []).map((tab) => tab.updateComplete));
    // Sem aba ativa (todas foram trocadas), volta a valer o índice pedido.
    if (!el?.tabs?.length || (!this.pending && el.activeTab)) return;

    const found = this.activeTabIndex() < el.tabs.length;
    this.syncing = true;
    if (found) el.activeTabIndex = this.activeTabIndex();
    else if (!el.activeTab) el.activeTabIndex = 0;
    this.syncing = false;
    this.pending = !found;
  }

  ngAfterViewInit(): void {
    const el = this.tabsRef()?.nativeElement;
    if (el) {
      el.activeTabIndex = this.activeTabIndex();
      el.addEventListener('change', (event: Event) => {
        // `change` de um campo projetado dentro das abas não é troca de aba.
        if (event.target !== el) return;
        // O evento nativo borbulharia até o host e chegaria a quem usa `(change)`.
        event.stopPropagation();
        if (this.syncing) return;
        this.pending = false;
        this.change.emit(el.activeTabIndex);
      });
    }
  }
}
