import { ChangeDetectionStrategy, Component, DOCUMENT, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from 'ng-m3';
import { BlocoDeCodigoComponent } from './bloco-de-codigo';
import { ControleComponent } from './controle';
import { CaixaDeMarcarComponent } from './exemplos/caixa-de-marcar';
import { CampoDeTextoComponent } from './exemplos/campo-de-texto';
import { ChaveComponent } from './exemplos/chave';
import { ControleDeslizanteComponent } from './exemplos/controle-deslizante';
import { FormularioCompletoComponent } from './exemplos/formulario-completo';
import { OpcaoComponent } from './exemplos/opcao';
import { SelecaoComponent } from './exemplos/selecao';
import { GUIA_FORMULARIOS_CODIGO } from './guia-formularios-codigo.generated';
import { SemFormFieldComponent } from './sem-form-field';

const IMPORTAR_FORM_FIELD = `// O input aparece, mas o formulário nunca recebe o valor
imports: [InputComponent]

// Certo: a diretiva entra junto com o componente
imports: [FormField, InputComponent]`;

const REGRA_NO_ESQUEMA = `<!-- Erro NG8022: o build para -->
<iu-input label="Nome" [disabled]="salvando()" [formField]="f.nome" />

<!-- Certo: só o [formField] no template -->
<iu-input label="Nome" [formField]="f.nome" />

// …e a regra no form()
disabled(path.nome, () => this.salvando());`;

const MENSAGEM = `// O campo fica vermelho, sem dizer por quê
required(path.nome);

// Certo
required(path.nome, { message: 'Informe seu nome' });`;

@Component({
  selector: 'app-guia-formularios',
  imports: [
    RouterLink,
    BlocoDeCodigoComponent,
    CaixaDeMarcarComponent,
    CampoDeTextoComponent,
    ChaveComponent,
    ControleComponent,
    ControleDeslizanteComponent,
    FormularioCompletoComponent,
    OpcaoComponent,
    SelecaoComponent,
    SemFormFieldComponent,
  ],
  templateUrl: './guia-formularios.html',
  styleUrl: './guia-formularios.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuiaFormulariosComponent {
  private readonly documento = inject(DOCUMENT);
  private readonly theme = inject(ThemeService);

  protected readonly isDark = this.theme.isDark;
  protected readonly codigo = GUIA_FORMULARIOS_CODIGO;
  protected readonly importarFormField = IMPORTAR_FORM_FIELD;
  protected readonly regraNoEsquema = REGRA_NO_ESQUEMA;
  protected readonly mensagem = MENSAGEM;

  protected readonly indice = [
    { id: 'formulario-completo', nome: 'Formulário completo' },
    { id: 'campo-de-texto', nome: 'Campo de texto' },
    { id: 'selecao', nome: 'Seleção' },
    { id: 'caixa-de-marcar', nome: 'Caixa de marcar' },
    { id: 'chave', nome: 'Chave' },
    { id: 'opcao', nome: 'Opção' },
    { id: 'controle-deslizante', nome: 'Controle deslizante' },
    { id: 'erros-comuns', nome: 'Erros comuns' },
  ];

  constructor() {
    // Quem chega por um link com #seção.
    afterNextRender(() => this.irPara(this.documento.location.hash.slice(1)));
  }

  protected alternarTema(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  /** O roteador muda o endereço; a rolagem e o foco ficam por nossa conta. */
  protected irPara(id: string): void {
    const secao = id && this.documento.getElementById(id);
    if (!secao) return;
    secao.scrollIntoView();
    secao.focus({ preventScroll: true });
  }
}
