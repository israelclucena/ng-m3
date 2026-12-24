import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { InputComponent } from 'ng-m3/input';
import { StepperComponent, type StepperMode, type StepperStep } from './stepper.component';

describe('StepperComponent — indicador', () => {
  let fixture: ComponentFixture<StepperComponent>;
  let component: StepperComponent;

  const sampleSteps: StepperStep[] = [
    { label: 'Account' },
    { label: 'Profile' },
    { label: 'Review' },
    { label: 'Done' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StepperComponent] }).compileComponents();
    fixture = TestBed.createComponent(StepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('.iu-stepper__bubble (número/ícone) é aria-hidden — a lista já diz a posição', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.detectChanges();
    const bolhas = fixture.nativeElement.querySelectorAll('.iu-stepper__bubble');
    expect(bolhas.length).toBe(sampleSteps.length);
    for (const bolha of bolhas) {
      expect(bolha.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('renders one .iu-stepper__step per step in steps input', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.detectChanges();
    const stepEls = fixture.nativeElement.querySelectorAll('.iu-stepper__step');
    expect(stepEls.length).toBe(sampleSteps.length);
  });

  it('step at activeStep index has .iu-stepper__step--active class', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.componentRef.setInput('activeStep', 2);
    fixture.detectChanges();
    const stepEls = fixture.nativeElement.querySelectorAll('.iu-stepper__step');
    expect(stepEls[2].classList.contains('iu-stepper__step--active')).toBe(true);
    expect(stepEls[0].classList.contains('iu-stepper__step--active')).toBe(false);
    expect(stepEls[1].classList.contains('iu-stepper__step--active')).toBe(false);
    expect(stepEls[3].classList.contains('iu-stepper__step--active')).toBe(false);
  });

  it('steps before activeStep have .iu-stepper__step--completed', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.componentRef.setInput('activeStep', 2);
    fixture.detectChanges();
    const stepEls = fixture.nativeElement.querySelectorAll('.iu-stepper__step');
    expect(stepEls[0].classList.contains('iu-stepper__step--completed')).toBe(true);
    expect(stepEls[1].classList.contains('iu-stepper__step--completed')).toBe(true);
    expect(stepEls[2].classList.contains('iu-stepper__step--completed')).toBe(false);
    expect(stepEls[3].classList.contains('iu-stepper__step--completed')).toBe(false);
  });

  it('isCompleted(i) returns true for i < activeStep, false otherwise', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.componentRef.setInput('activeStep', 2);
    fixture.detectChanges();
    expect(component.isCompleted(0)).toBe(true);
    expect(component.isCompleted(1)).toBe(true);
    expect(component.isCompleted(2)).toBe(false);
    expect(component.isCompleted(3)).toBe(false);
  });

  it('isClickable in linear mode returns true for i <= activeStep, false otherwise', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.componentRef.setInput('activeStep', 1);
    fixture.componentRef.setInput('mode', 'linear');
    fixture.detectChanges();
    expect(component.isClickable(0)).toBe(true);
    expect(component.isClickable(1)).toBe(true);
    expect(component.isClickable(2)).toBe(false);
    expect(component.isClickable(3)).toBe(false);
  });

  it('isClickable in free mode returns true for any index', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.componentRef.setInput('activeStep', 1);
    fixture.componentRef.setInput('mode', 'free');
    fixture.detectChanges();
    expect(component.isClickable(0)).toBe(true);
    expect(component.isClickable(1)).toBe(true);
    expect(component.isClickable(2)).toBe(true);
    expect(component.isClickable(3)).toBe(true);
  });

  it('next() emits stepChange with prev+1 when not last; does not emit on last', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.componentRef.setInput('activeStep', 1);
    fixture.detectChanges();

    const spy = jest.fn();
    component.stepChange.subscribe(spy);

    component.next();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith({ previousIndex: 1, currentIndex: 2 });

    spy.mockClear();
    fixture.componentRef.setInput('activeStep', sampleSteps.length - 1);
    fixture.detectChanges();
    component.next();
    expect(spy).not.toHaveBeenCalled();
  });

  it('back() emits stepChange with prev-1 when not first; does not emit at 0', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.componentRef.setInput('activeStep', 2);
    fixture.detectChanges();

    const spy = jest.fn();
    component.stepChange.subscribe(spy);

    component.back();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith({ previousIndex: 2, currentIndex: 1 });

    spy.mockClear();
    fixture.componentRef.setInput('activeStep', 0);
    fixture.detectChanges();
    component.back();
    expect(spy).not.toHaveBeenCalled();
  });

  it('finish() emits finished output (no value)', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.detectChanges();

    const spy = jest.fn();
    component.finished.subscribe(spy);

    component.finish();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('onStepClick emits stepChange when clickable, does not emit when not clickable', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.componentRef.setInput('activeStep', 1);
    fixture.componentRef.setInput('mode', 'linear');
    fixture.detectChanges();

    const spy = jest.fn();
    component.stepChange.subscribe(spy);

    // clickable: index 0 (completed)
    component.onStepClick(0);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith({ previousIndex: 1, currentIndex: 0 });

    spy.mockClear();
    // not clickable: index 3 (ahead in linear)
    component.onStepClick(3);
    expect(spy).not.toHaveBeenCalled();
  });

  it('showControls=false: nav buttons not rendered', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.componentRef.setInput('showControls', false);
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('.iu-stepper__nav');
    expect(nav).toBeNull();
  });

  it('showControls=true (default): nav buttons are rendered', () => {
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('.iu-stepper__nav');
    expect(nav).not.toBeNull();
  });
});

@Component({
  selector: 'iu-stepper-test-host',
  imports: [StepperComponent],
  template: `
    <iu-stepper
      [steps]="steps()"
      [(activeStep)]="active"
      [mode]="mode()"
      [disabled]="disabled()"
      [labels]="labels"
      (stepChange)="events.push('change ' + $event.previousIndex + '>' + $event.currentIndex)"
      (refused)="events.push('refused ' + $event.index)"
      (finished)="events.push('finished')"
    >
      <p>content {{ active() }}</p>
      <input id="ok" />
      @if (active() === 1) {
        <input id="terms" [attr.aria-invalid]="invalid() || null" />
      }
    </iu-stepper>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly active = signal(0);
  readonly mode = signal<StepperMode>('linear');
  readonly disabled = signal(false);
  readonly invalid = signal(false);
  readonly labels = { next: 'Avançar' };
  readonly events: string[] = [];
  readonly steps = signal<StepperStep[]>([]);
  readonly defaultSteps = computed<StepperStep[]>(() => [
    { label: 'Account' },
    { label: 'Terms', invalid: this.invalid() },
    { label: 'Extras', optional: true },
    { label: 'Review' },
  ]);
  readonly stepper = viewChild.required(StepperComponent);
}

describe('StepperComponent — navegação', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  function render(): void {
    host.steps.set(host.defaultSteps());
    fixture.detectChanges();
    // O anúncio de uma recusa sai depois do render.
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    document.body.appendChild(el);
    render();
  });

  afterEach(() => el.remove());

  const buttons = () => Array.from(el.querySelectorAll<HTMLButtonElement>('.iu-stepper__step'));
  const announced = () => el.querySelector('[aria-live]')?.textContent?.trim();
  const panel = () => el.querySelector<HTMLElement>('.iu-stepper__content');
  const go = (action: (s: StepperComponent) => void) => {
    action(host.stepper());
    render();
  };

  it('marca só o passo atual com aria-current="step"', () => {
    go((s) => s.next());
    expect(buttons().map((b) => b.getAttribute('aria-current'))).toEqual([null, 'step', null, null]);
  });

  it('avança, volta, atualiza [(activeStep)] e emite um stepChange por troca', () => {
    go((s) => s.next());
    expect(host.active()).toBe(1);
    go((s) => s.back());
    expect(host.active()).toBe(0);
    expect(host.events).toEqual(['change 0>1', 'change 1>0']);
  });

  it('back() no primeiro passo e next() no último não fazem nada', () => {
    go((s) => s.back());
    host.active.set(3);
    render();
    go((s) => s.next());
    expect(host.active()).toBe(3);
    expect(host.events).toEqual([]);
  });

  it('anuncia a troca e leva o foco ao conteúdo, que tem o nome do passo', () => {
    expect(announced()).toBe('');
    go((s) => s.next());
    expect(announced()).toBe('Step 2 of 4: Terms');
    expect(document.activeElement).toBe(panel());
    const name = panel()?.getAttribute('aria-labelledby') ?? '';
    expect(document.getElementById(name)?.textContent).toBe('Terms');
  });

  it('troca feita por fora é anunciada, mas não mexe no foco', () => {
    host.active.set(2);
    render();
    expect(announced()).toBe('Step 3 of 4: Extras');
    expect(document.activeElement).toBe(document.body);
    expect(host.events).toEqual([]);
  });

  it('linear: não sai do passo inválido, avisa, marca o erro e foca o campo inválido', () => {
    host.invalid.set(true);
    go((s) => s.next());
    expect(buttons()[1].classList).not.toContain('iu-stepper__step--error');

    go((s) => s.next());
    expect(host.active()).toBe(1);
    expect(host.events).toEqual(['change 0>1', 'refused 1']);
    expect(announced()).toBe('Terms has errors');
    expect(document.activeElement?.id).toBe('terms');
    expect(buttons()[1].classList).toContain('iu-stepper__step--error');
    expect(buttons()[1].textContent).toContain('Has errors');

    host.invalid.set(false);
    render();
    expect(buttons()[1].classList).not.toContain('iu-stepper__step--error');
    go((s) => s.next());
    expect(host.active()).toBe(2);
  });

  it('a mesma recusa duas vezes muda o texto anunciado, para ser lida de novo', () => {
    host.invalid.set(true);
    host.active.set(1);
    render();
    go((s) => s.next());
    const first = el.querySelector('[aria-live]')?.textContent;
    go((s) => s.next());
    expect(el.querySelector('[aria-live]')?.textContent).not.toBe(first);
  });

  it('linear: voltar de um passo inválido é permitido', () => {
    host.invalid.set(true);
    host.active.set(1);
    render();
    go((s) => s.back());
    expect(host.active()).toBe(0);
    expect(buttons()[1].classList).not.toContain('iu-stepper__step--error');
  });

  it('linear: só dá para clicar até o passo mais distante já visto', () => {
    expect(buttons().map((b) => b.disabled)).toEqual([false, true, true, true]);
    host.active.set(2);
    render();
    buttons()[0].click();
    render();
    expect(host.active()).toBe(0);
    expect(buttons().map((b) => b.disabled)).toEqual([false, false, false, true]);
    expect(buttons()[1].classList).toContain('iu-stepper__step--completed');
    expect(buttons()[2].classList).not.toContain('iu-stepper__step--completed');
  });

  it('linear: pular para frente para no primeiro passo inválido do caminho', () => {
    host.active.set(3);
    render();
    host.active.set(0);
    host.invalid.set(true);
    render();
    host.events.length = 0;
    buttons()[3].click();
    render();
    expect(host.active()).toBe(1);
    expect(host.events).toEqual(['change 0>1', 'refused 1']);
    expect(document.activeElement?.id).toBe('terms');
    expect(announced()).toBe('Terms has errors');
  });

  it('livre: vai a qualquer passo, sem marcar como concluído o que foi pulado', () => {
    host.mode.set('free');
    host.invalid.set(true);
    render();
    expect(buttons().every((b) => !b.disabled)).toBe(true);
    buttons()[1].click();
    render();
    buttons()[3].click();
    render();
    expect(host.active()).toBe(3);
    const completed = buttons().map((b) => b.classList.contains('iu-stepper__step--completed'));
    expect(completed).toEqual([true, false, false, false]);
    expect(buttons()[1].classList).toContain('iu-stepper__step--error');
  });

  it('finish() leva ao primeiro passo inválido e só emite finished sem nenhum', () => {
    host.mode.set('free');
    host.invalid.set(true);
    host.active.set(3);
    render();
    go((s) => s.finish());
    expect(host.events).toEqual(['change 3>1', 'refused 1']);

    host.invalid.set(false);
    render();
    go((s) => s.finish());
    expect(host.events.at(-1)).toBe('finished');
  });

  it('clicar no passo atual não emite nada', () => {
    buttons()[0].click();
    render();
    expect(host.events).toEqual([]);
  });

  it('disabled desabilita os passos e os botões', () => {
    host.disabled.set(true);
    render();
    expect(buttons().every((b) => b.disabled)).toBe(true);
    const nav = Array.from(el.querySelectorAll<HTMLElement & { disabled: boolean }>('.iu-stepper__nav iu-button > *'));
    expect(nav.map((b) => b.disabled)).toEqual([true, true]);
  });

  it('labels troca só os textos passados; optional aparece no passo opcional', () => {
    const nav = Array.from(el.querySelectorAll('.iu-stepper__nav iu-button')).map((b) => b.textContent?.trim());
    expect(nav).toEqual(['Back', 'Avançar']);
    expect(buttons()[2].textContent).toContain('Optional');
  });

  it('reset() volta ao primeiro passo sem nenhum concluído', () => {
    host.active.set(3);
    render();
    go((s) => s.reset());
    expect(host.active()).toBe(0);
    expect(buttons().map((b) => b.disabled)).toEqual([false, true, true, true]);
  });

  it('activeStep fora do intervalo fica no último passo; passos que chegam depois não são anunciados', () => {
    const late = TestBed.createComponent(StepperComponent);
    late.componentRef.setInput('activeStep', 9);
    late.detectChanges();
    late.componentRef.setInput('steps', [{ label: 'A' }, { label: 'B' }]);
    late.detectChanges();
    const root: HTMLElement = late.nativeElement;
    expect(root.querySelector('[aria-current]')?.textContent).toContain('B');
    expect(root.querySelector('[aria-live]')?.textContent).toBe('');
  });
});

@Component({
  selector: 'iu-stepper-test-form',
  imports: [StepperComponent, InputComponent, FormField],
  template: `
    <iu-stepper [steps]="steps" [(activeStep)]="active">
      @if (active() === 0) {
        <iu-input label="Name" [formField]="f.name" />
        <iu-input label="Street" [formField]="f.address.street" />
        <iu-input label="City" [formField]="f.address.city" />
      }
    </iu-stepper>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormHost {
  readonly active = signal(0);
  readonly model = signal({ name: 'Ana', address: { street: 'Rua A', city: '' } });
  readonly f = form(this.model, (path) => {
    required(path.name);
    required(path.address.city);
  });
  readonly steps: StepperStep[] = [{ label: 'Data', fields: [this.f.name, this.f.address] }, { label: 'Review' }];
  readonly stepper = viewChild.required(StepperComponent);
}

describe('StepperComponent — com [formField]', () => {
  it('fields: recusa, marca como tocado e foca o campo inválido, mesmo dentro de um grupo', () => {
    const fixture = TestBed.createComponent(FormHost);
    const el: HTMLElement = fixture.nativeElement;
    document.body.appendChild(el);
    fixture.detectChanges();
    const { stepper, f, active, model } = fixture.componentInstance;

    stepper().next();
    fixture.detectChanges();
    expect(active()).toBe(0);
    expect(f.address.city().touched()).toBe(true);
    expect(document.activeElement?.closest('iu-input')?.getAttribute('label')).toBe('City');
    expect(el.querySelector('.iu-stepper__step--error')).not.toBeNull();

    model.set({ name: 'Ana', address: { street: 'Rua A', city: 'Lisboa' } });
    fixture.detectChanges();
    expect(el.querySelector('.iu-stepper__step--error')).toBeNull();
    stepper().next();
    fixture.detectChanges();
    expect(active()).toBe(1);
    el.remove();
  });
});
