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
  InputComponent,
  ThemeService,
  type ThemeMode,
} from 'ng-m3';

/** Ordem fixa dos modos no botão de alternância da página. */
const MODE_ORDER: readonly ThemeMode[] = ['light', 'dark', 'system'];

const MODE_LABEL: Record<ThemeMode, string> = {
  light: '☀ Claro',
  dark: '🌙 Escuro',
  system: '🖥 Sistema',
};

@Component({
  selector: 'app-theme-guide',
  standalone: true,
  imports: [RouterLink, ButtonComponent, CardComponent, InputComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './theme-guide.html',
  styleUrl: './theme-guide.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeGuideComponent {
  readonly theme = inject(ThemeService);
  readonly modes = MODE_ORDER;
  readonly modeLabel = MODE_LABEL;

  setMode(mode: ThemeMode): void {
    this.theme.setMode(mode);
  }

  setPalette(key: string): void {
    this.theme.setPalette(key);
  }
}
