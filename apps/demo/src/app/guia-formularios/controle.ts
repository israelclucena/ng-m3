import { ChangeDetectionStrategy, Component, OnInit, WritableSignal, input } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { ButtonComponent } from 'ng-m3';
import { BlocoDeCodigoComponent } from './bloco-de-codigo';

/** Um controle do guia: o exemplo rodando, o estado do campo dele e o código. */
@Component({
  selector: 'app-controle',
  imports: [ButtonComponent, BlocoDeCodigoComponent],
  templateUrl: './controle.html',
  styleUrl: './controle.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ControleComponent implements OnInit {
  readonly nome = input.required<string>();
  readonly seletor = input.required<string>();
  readonly codigo = input.required<string>();
  readonly campo = input.required<FieldTree<unknown>>();
  readonly bloqueado = input.required<WritableSignal<boolean>>();

  private valorInicial: unknown;

  ngOnInit(): void {
    this.valorInicial = this.campo()().value();
  }

  protected valor(): string {
    return JSON.stringify(this.campo()().value());
  }

  protected validar(): void {
    this.campo()().markAsTouched();
  }

  protected recomecar(): void {
    this.bloqueado().set(false);
    this.campo()().reset(this.valorInicial);
  }
}
