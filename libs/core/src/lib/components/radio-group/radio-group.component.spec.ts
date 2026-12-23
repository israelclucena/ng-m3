import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RadioGroupComponent } from './radio-group.component';

describe('RadioGroupComponent', () => {
  let fixture: ComponentFixture<RadioGroupComponent>;
  let component: RadioGroupComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RadioGroupComponent] }).compileComponents();
    fixture = TestBed.createComponent(RadioGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('has correct default values', () => {
    expect(component.value()).toBe('');
    expect(component.disabled()).toBe(false);
    expect(component.touched()).toBe(false);
    expect(component.invalid()).toBe(false);
    expect(component.errors()).toEqual([]);
  });

  it('renders role=radiogroup', () => {
    const el = fixture.nativeElement.querySelector('.iu-radio-group') as HTMLElement;
    expect(el.getAttribute('role')).toBe('radiogroup');
  });

  it('sets aria-label when ariaLabel is provided', () => {
    fixture.componentRef.setInput('ariaLabel', 'Cor');
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('.iu-radio-group') as HTMLElement;
    expect(el.getAttribute('aria-label')).toBe('Cor');
  });

  it('select() updates value()', () => {
    component.select('blue');
    expect(component.value()).toBe('blue');
  });

  it('markTouched() emits touch', () => {
    const spy = jest.fn();
    component.touch.subscribe(spy);
    component.markTouched();
    expect(spy).toHaveBeenCalled();
  });

  it('shows the first error message only when touched and invalid', () => {
    fixture.componentRef.setInput('invalid', true);
    fixture.componentRef.setInput('errors', [{ kind: 'required', message: 'Escolha uma cor.' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.iu-radio-group__error')).toBeNull();

    fixture.componentRef.setInput('touched', true);
    fixture.detectChanges();
    const err = fixture.nativeElement.querySelector('.iu-radio-group__error') as HTMLElement;
    expect(err.textContent?.trim()).toBe('Escolha uma cor.');
  });
});
