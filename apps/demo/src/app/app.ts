import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GlobalSearchComponent } from './global-search/global-search';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, GlobalSearchComponent],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.scss',
})
export class App {}
