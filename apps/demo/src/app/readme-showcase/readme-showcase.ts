import {
  Component,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ButtonComponent,
  CardComponent,
  ChipComponent,
  InputComponent,
  ListComponent,
  ListItemComponent,
  SelectComponent,
  ThemeService,
} from 'ng-m3';

export interface ReadmeShowcaseItem {
  readonly id: string;
  readonly title: string;
  readonly code: string;
}

/**
 * Os 6 componentes mais usados da lib (vitrine de 1 página para o README de
 * npm) — subconjunto deliberadamente menor que /showcase (11 componentes):
 * aqui o alvo é um screenshot claro/escuro curto, não o catálogo completo.
 */
export const README_SHOWCASE_ITEMS: readonly ReadmeShowcaseItem[] = [
  {
    id: 'button',
    title: 'Button',
    code: `<iu-button variant="primary" label="Primary"></iu-button>`,
  },
  {
    id: 'select',
    title: 'Select',
    code: `<iu-select variant="outlined" label="Country">
  <md-select-option value="pt"><div slot="headline">Portugal</div></md-select-option>
</iu-select>`,
  },
  {
    id: 'card',
    title: 'Card',
    code: `<iu-card variant="elevated" title="Card" subtitle="Elevated">
  <p>Card content.</p>
</iu-card>`,
  },
  {
    id: 'list',
    title: 'List',
    code: `<iu-list>
  <iu-list-item headline="Inbox" supportingText="5 new messages"></iu-list-item>
</iu-list>`,
  },
  {
    id: 'chip',
    title: 'Chip',
    code: `<iu-chip variant="filter" label="Filter" [selected]="true"></iu-chip>`,
  },
  {
    id: 'input',
    title: 'Text Field',
    code: `<iu-input variant="outlined" label="Email" type="email" placeholder="email@example.com"></iu-input>`,
  },
] as const;

@Component({
  selector: 'app-readme-showcase',
  standalone: true,
  imports: [
    RouterLink,
    ButtonComponent,
    CardComponent,
    ChipComponent,
    InputComponent,
    ListComponent,
    ListItemComponent,
    SelectComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './readme-showcase.html',
  styleUrl: './readme-showcase.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReadmeShowcaseComponent {
  private readonly theme = inject(ThemeService);

  readonly items = README_SHOWCASE_ITEMS;
  readonly dark = this.theme.isDark;

  toggleTheme(): void {
    this.theme.setMode(this.dark() ? 'light' : 'dark');
  }
}
