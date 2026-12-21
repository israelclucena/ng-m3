import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChipSetComponent, ChipSetItem } from './chip-set.component';

describe('ChipSetComponent', () => {
  let fixture: ComponentFixture<ChipSetComponent>;
  let component: ChipSetComponent;

  const items: ChipSetItem[] = [
    { id: 'a', variant: 'assist', label: 'Help' },
    { id: 'f', variant: 'filter', label: 'Vegetarian', selected: true },
    { id: 'i', variant: 'input', label: 'John', removable: true },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ChipSetComponent] }).compileComponents();
    fixture = TestBed.createComponent(ChipSetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('defaults items to an empty array and ariaLabel to empty', () => {
    expect(component.items()).toEqual([]);
    expect(component.ariaLabel()).toBe('');
  });

  it('renders one <md-chip-set> wrapping every native chip directly (no iu-chip wrapper in between)', () => {
    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
    const set = fixture.nativeElement.querySelector('md-chip-set');
    expect(set).toBeTruthy();
    const directChips = Array.from(set.children) as HTMLElement[];
    expect(directChips.map((el) => el.tagName)).toEqual(['MD-ASSIST-CHIP', 'MD-FILTER-CHIP', 'MD-INPUT-CHIP']);
    // Nenhum <iu-chip> no meio — cada md-*-chip é filho direto do md-chip-set,
    // senão o roving-tabindex do Material Web não reconhece o grupo.
    expect(set.querySelector('iu-chip')).toBeNull();
  });

  it('sets aria-label on the md-chip-set host when ariaLabel is provided', () => {
    fixture.componentRef.setInput('ariaLabel', 'Filtros de dieta');
    fixture.detectChanges();
    const set = fixture.nativeElement.querySelector('md-chip-set');
    expect(set.getAttribute('aria-label')).toBe('Filtros de dieta');
  });

  it('omits aria-label when ariaLabel is empty', () => {
    const set = fixture.nativeElement.querySelector('md-chip-set');
    expect(set.hasAttribute('aria-label')).toBe(false);
  });

  it('hostClass includes base, variant and modifier tokens', () => {
    expect(component.hostClass(items[0])).toBe('iu-chip iu-chip--assist');
    expect(component.hostClass({ ...items[0], elevated: true })).toContain('iu-chip--elevated');
    expect(component.hostClass({ ...items[0], disabled: true })).toContain('iu-chip--disabled');
    expect(component.hostClass({ ...items[1] })).toContain('iu-chip--selected');
  });

  it('onClick emits chipClick with item and index when not disabled', () => {
    const spy = jest.fn();
    component.chipClick.subscribe(spy);
    component.onClick(items[0], 0);
    expect(spy).toHaveBeenCalledWith({ item: items[0], index: 0 });
  });

  it('onClick does NOT emit chipClick when the item is disabled', () => {
    const spy = jest.fn();
    component.chipClick.subscribe(spy);
    component.onClick({ ...items[0], disabled: true }, 0);
    expect(spy).not.toHaveBeenCalled();
  });

  it('onSelected emits selectedChange with item, index and target.selected', () => {
    const spy = jest.fn();
    component.selectedChange.subscribe(spy);
    const target = document.createElement('div') as HTMLElement & { selected?: boolean };
    target.selected = true;
    const event = { target } as unknown as Event;
    component.onSelected(event, items[1], 1);
    expect(spy).toHaveBeenCalledWith({ item: items[1], index: 1, selected: true });
  });

  it('onRemoved emits removed with item and index', () => {
    const spy = jest.fn();
    component.removed.subscribe(spy);
    component.onRemoved(items[2], 2);
    expect(spy).toHaveBeenCalledWith({ item: items[2], index: 2 });
  });
});
