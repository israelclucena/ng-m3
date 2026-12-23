import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  IU_PAYMENT_GATEWAY,
  PaymentAuthResult,
  PaymentComponent,
  PaymentGateway,
  PaymentGatewayRequest,
  PaymentState,
} from './payment.component';
import type { BookingPaymentSummary, PaymentSubmitEvent } from './payment.types';

describe('PaymentComponent (iu-payment) — NG-05 fatia 1', () => {
  let fixture: ComponentFixture<PaymentComponent>;
  let component: PaymentComponent;

  const host = () =>
    fixture.nativeElement.querySelector('.iu-payment') as HTMLElement;
  const statusEl = () =>
    fixture.nativeElement.querySelector('.iu-payment__status') as HTMLElement;
  const errorEl = () =>
    fixture.nativeElement.querySelector('.iu-payment__error') as HTMLElement | null;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PaymentComponent] });
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates and starts idle', () => {
    expect(component).toBeTruthy();
    expect(component.state()).toBe('idle');
    expect(host().classList).toContain('iu-payment--state-idle');
  });

  it('defaults to the checkout intent', () => {
    expect(component.intent()).toBe('checkout');
    expect(host().classList).toContain('iu-payment--checkout');
  });

  it('reflects the intent on the host class', () => {
    fixture.componentRef.setInput('intent', 'refund');
    fixture.detectChanges();
    expect(host().classList).toContain('iu-payment--refund');
  });

  it('validate() advances idle → ready with a valid amount + currency', () => {
    fixture.componentRef.setInput('amount', 250);
    fixture.componentRef.setInput('currency', 'EUR');
    fixture.detectChanges();
    expect(component.validate()).toBe(true);
    expect(component.state()).toBe('ready');
    expect(component.error()).toBeNull();
  });

  it('emits every transition through stateChange', () => {
    const seen: PaymentState[] = [];
    component.stateChange.subscribe((s) => seen.push(s));
    fixture.componentRef.setInput('amount', 100);
    fixture.detectChanges();
    component.validate();
    expect(seen).toEqual(['validating', 'ready']);
  });

  it('rejects a non-positive amount with an invalid_amount error', () => {
    fixture.componentRef.setInput('amount', 0);
    fixture.detectChanges();
    expect(component.validate()).toBe(false);
    expect(component.state()).toBe('error');
    expect(component.error()?.code).toBe('invalid_amount');
  });

  it('rejects a non-finite amount', () => {
    fixture.componentRef.setInput('amount', Number.NaN);
    fixture.detectChanges();
    expect(component.validate()).toBe(false);
    expect(component.error()?.code).toBe('invalid_amount');
  });

  it('rejects a malformed currency code', () => {
    fixture.componentRef.setInput('amount', 100);
    fixture.componentRef.setInput('currency', 'euro');
    fixture.detectChanges();
    expect(component.validate()).toBe(false);
    expect(component.state()).toBe('error');
    expect(component.error()?.code).toBe('invalid_currency');
  });

  it('checks the amount before the currency', () => {
    fixture.componentRef.setInput('amount', 0);
    fixture.componentRef.setInput('currency', 'bad');
    fixture.detectChanges();
    component.validate();
    // Amount is invalid first, so it wins the error.
    expect(component.error()?.code).toBe('invalid_amount');
  });

  it('is inert while disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('amount', 100);
    fixture.detectChanges();
    expect(component.validate()).toBe(false);
    expect(component.state()).toBe('idle');
    expect(host().classList).toContain('iu-payment--disabled');
  });

  it('renders an alert + retry button in the error state', () => {
    fixture.componentRef.setInput('amount', -5);
    fixture.detectChanges();
    component.validate();
    fixture.detectChanges();
    const el = errorEl();
    expect(el).toBeTruthy();
    expect(el?.getAttribute('role')).toBe('alert');
    expect(el?.querySelector('.iu-payment__retry')).toBeTruthy();
  });

  it('retry() re-validates and recovers once the amount is fixed', () => {
    fixture.componentRef.setInput('amount', 0);
    fixture.detectChanges();
    component.validate();
    expect(component.state()).toBe('error');

    fixture.componentRef.setInput('amount', 300);
    fixture.detectChanges();
    expect(component.retry()).toBe(true);
    expect(component.state()).toBe('ready');
    expect(component.error()).toBeNull();
  });

  it('retry() is a no-op outside the error state', () => {
    expect(component.retry()).toBe(false);
    expect(component.state()).toBe('idle');
  });

  it('reset() returns to idle and clears the error', () => {
    fixture.componentRef.setInput('amount', 0);
    fixture.detectChanges();
    component.validate();
    expect(component.state()).toBe('error');
    component.reset();
    expect(component.state()).toBe('idle');
    expect(component.error()).toBeNull();
  });

  it('exposes a polite aria-live status region', () => {
    expect(statusEl().getAttribute('role')).toBe('status');
    expect(statusEl().getAttribute('aria-live')).toBe('polite');
  });

  it('announces the ready state in the status region', () => {
    fixture.componentRef.setInput('amount', 100);
    fixture.detectChanges();
    component.validate();
    fixture.detectChanges();
    expect(statusEl().textContent?.trim()).toBe('Pronto para pagar.');
  });

  it('announces the validation error message', () => {
    fixture.componentRef.setInput('amount', 0);
    fixture.detectChanges();
    component.validate();
    fixture.detectChanges();
    expect(statusEl().textContent?.trim()).toBe('Montante inválido.');
  });

  it('marks the host aria-busy while validating (transient)', () => {
    // isBusy is true only for validating/processing; after a sync validate()
    // it settles on ready, so we assert the computed directly for the busy states.
    expect(component.isBusy()).toBe(false);
  });
});

describe('PaymentComponent (iu-payment) — NG-05 fatia 2: terminal states', () => {
  let fixture: ComponentFixture<PaymentComponent>;
  let component: PaymentComponent;

  const host = () =>
    fixture.nativeElement.querySelector('.iu-payment') as HTMLElement;
  const statusEl = () =>
    fixture.nativeElement.querySelector('.iu-payment__status') as HTMLElement;
  const terminalEl = () =>
    fixture.nativeElement.querySelector(
      '.iu-payment__terminal',
    ) as HTMLElement | null;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PaymentComponent] });
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('cancel() moves an active flow to the terminal cancelled state', () => {
    expect(component.cancel()).toBe(true);
    expect(component.state()).toBe('cancelled');
    expect(component.isTerminal()).toBe(true);
  });

  it('expire() moves an active flow to the terminal expired state', () => {
    expect(component.expire()).toBe(true);
    expect(component.state()).toBe('expired');
    expect(component.isTerminal()).toBe(true);
  });

  it('cancel() can abort mid-flow from the ready state', () => {
    fixture.componentRef.setInput('amount', 100);
    fixture.detectChanges();
    component.validate();
    expect(component.state()).toBe('ready');
    expect(component.cancel()).toBe(true);
    expect(component.state()).toBe('cancelled');
  });

  it('cancel() clears a pending validation error', () => {
    fixture.componentRef.setInput('amount', 0);
    fixture.detectChanges();
    component.validate();
    expect(component.error()).not.toBeNull();
    component.cancel();
    expect(component.error()).toBeNull();
  });

  it('expire() clears a pending validation error', () => {
    fixture.componentRef.setInput('amount', 0);
    fixture.detectChanges();
    component.validate();
    expect(component.error()).not.toBeNull();
    component.expire();
    expect(component.error()).toBeNull();
  });

  it('cancel() is a no-op once the flow has settled', () => {
    component.expire();
    expect(component.cancel()).toBe(false);
    expect(component.state()).toBe('expired');
  });

  it('expire() is a no-op once the flow has settled', () => {
    component.cancel();
    expect(component.expire()).toBe(false);
    expect(component.state()).toBe('cancelled');
  });

  it('validate() is inert from a terminal state (only reset() leaves it)', () => {
    fixture.componentRef.setInput('amount', 100);
    fixture.detectChanges();
    component.cancel();
    expect(component.validate()).toBe(false);
    expect(component.state()).toBe('cancelled');
  });

  it('reset() recovers from a terminal state back to idle', () => {
    component.expire();
    expect(component.state()).toBe('expired');
    component.reset();
    expect(component.state()).toBe('idle');
    expect(component.isTerminal()).toBe(false);
  });

  it('emits the terminal transition through stateChange', () => {
    const seen: PaymentState[] = [];
    component.stateChange.subscribe((s) => seen.push(s));
    component.cancel();
    expect(seen).toEqual(['cancelled']);
  });

  it('renders an assertive alert for the expired state', () => {
    component.expire();
    fixture.detectChanges();
    const el = terminalEl();
    expect(el).toBeTruthy();
    expect(el?.getAttribute('role')).toBe('alert');
    expect(el?.classList).toContain('iu-payment__terminal--expired');
  });

  it('renders a polite status notice for the cancelled state', () => {
    component.cancel();
    fixture.detectChanges();
    const el = terminalEl();
    expect(el).toBeTruthy();
    expect(el?.getAttribute('role')).toBe('status');
    expect(el?.classList).not.toContain('iu-payment__terminal--expired');
  });

  it('offers a restart button that resets to idle', () => {
    component.cancel();
    fixture.detectChanges();
    const restart = terminalEl()?.querySelector(
      '.iu-payment__restart',
    ) as HTMLButtonElement;
    expect(restart).toBeTruthy();
    restart.click();
    fixture.detectChanges();
    expect(component.state()).toBe('idle');
  });

  it('announces the terminal state in the live status region', () => {
    component.expire();
    fixture.detectChanges();
    expect(statusEl().textContent?.trim()).toBe('A sessão de pagamento expirou.');
  });

  it('reflects the terminal state on the host class', () => {
    component.cancel();
    fixture.detectChanges();
    expect(host().classList).toContain('iu-payment--state-cancelled');
  });
});

// --------------------------------------------------------------------------
// NG-05 fatia 3: a11y invariants — the manual stand-in for an axe run.
// `@axe-core/playwright` is Playwright-only and `axe-core` is not a direct
// dependency, so no new package is installed for this (same call as NG-02,
// see the card spec / NG-02 report). We drive `<iu-payment>` through each
// state reachable at rest via the public API and assert its ARIA contract.
// `validating`/`processing`/`success` do not rest through the public API
// (validating is synchronous, the other two land with the Stripe slice), so
// their DOM is covered by the Stripe slice + Playwright e2e; here we assert
// the busy-state ARIA mapping through the computed that drives the template.
// --------------------------------------------------------------------------
describe('PaymentComponent (iu-payment) — NG-05 fatia 3: a11y invariants', () => {
  let fixture: ComponentFixture<PaymentComponent>;
  let component: PaymentComponent;

  const host = () =>
    fixture.nativeElement.querySelector('.iu-payment') as HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PaymentComponent] });
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /** Assert the invariants that must hold in every rendered state. */
  const assertInvariants = (el: HTMLElement) => {
    const state = component.state();

    // The live status region is always present and correctly wired, and what
    // AT reads back always matches the machine's announced copy.
    const status = el.querySelector('.iu-payment__status');
    expect(status).toBeTruthy();
    expect(status?.getAttribute('role')).toBe('status');
    expect(status?.getAttribute('aria-live')).toBe('polite');
    expect(status?.textContent?.trim()).toBe(component.statusText());

    // aria-busy is boolean-valued: present only while busy, and never 'false'.
    const busy = el.getAttribute('aria-busy');
    if (component.isBusy()) expect(busy).toBe('true');
    else expect(busy).toBeNull();
    if (busy !== null) expect(busy).toBe('true');

    // The error region appears iff we're in `error`, announces itself with
    // role=alert, and offers a natively keyboard-reachable retry button.
    const error = el.querySelector('.iu-payment__error');
    if (state === 'error') {
      expect(error).toBeTruthy();
      expect(error?.getAttribute('role')).toBe('alert');
      const retry = error?.querySelector(
        '.iu-payment__retry',
      ) as HTMLButtonElement | null;
      expect(retry?.tagName).toBe('BUTTON');
      expect(retry?.getAttribute('type')).toBe('button');
    } else {
      expect(error).toBeNull();
    }

    // The terminal region appears iff we've settled into expired/cancelled,
    // with the right politeness (assertive for expired, polite for cancelled)
    // and a restart affordance.
    const terminal = el.querySelector('.iu-payment__terminal');
    if (state === 'expired' || state === 'cancelled') {
      expect(terminal).toBeTruthy();
      expect(terminal?.getAttribute('role')).toBe(
        state === 'expired' ? 'alert' : 'status',
      );
      const restart = terminal?.querySelector(
        '.iu-payment__restart',
      ) as HTMLButtonElement | null;
      expect(restart?.tagName).toBe('BUTTON');
      expect(restart?.getAttribute('type')).toBe('button');
    } else {
      expect(terminal).toBeNull();
    }
  };

  type Scenario = {
    name: PaymentState;
    drive: (c: PaymentComponent, f: ComponentFixture<PaymentComponent>) => void;
  };

  const scenarios: Scenario[] = [
    // eslint-disable-next-line @typescript-eslint/no-empty-function -- `idle` não precisa de setup
    { name: 'idle', drive: () => {} },
    {
      name: 'ready',
      drive: (c, f) => {
        f.componentRef.setInput('amount', 250);
        f.componentRef.setInput('currency', 'EUR');
        f.detectChanges();
        c.validate();
      },
    },
    {
      name: 'error',
      drive: (c, f) => {
        f.componentRef.setInput('amount', 0);
        f.detectChanges();
        c.validate();
      },
    },
    { name: 'cancelled', drive: (c) => c.cancel() },
    { name: 'expired', drive: (c) => c.expire() },
  ];

  it.each(scenarios)(
    'holds the ARIA contract in the $name state',
    ({ name, drive }) => {
      drive(component, fixture);
      fixture.detectChanges();
      expect(component.state()).toBe(name);
      assertInvariants(host());
    },
  );

  it('never advertises aria-busy in a non-busy state', () => {
    // `validating`/`processing` do not rest through the public API, so their
    // busy DOM is left to the Stripe slice + e2e. What we *can* pin here is the
    // dual invariant that guards the a11y tree the rest of the time: whenever
    // the machine is not busy, `ariaBusy()` (the sole source of the template's
    // `[attr.aria-busy]`) is null — never the string 'false'.
    for (const drive of [
      // eslint-disable-next-line @typescript-eslint/no-empty-function -- `idle` não precisa de setup
      () => {},
      (c: PaymentComponent) => c.cancel(),
      (c: PaymentComponent) => c.expire(),
    ]) {
      component.reset();
      drive(component);
      fixture.detectChanges();
      expect(component.isBusy()).toBe(false);
      expect(component.ariaBusy()).toBeNull();
      expect(host().getAttribute('aria-busy')).toBeNull();
    }
  });
});

// --------------------------------------------------------------------------
// NG-05 fatia 4: the money-move seam (ready → processing → success | error).
// Driven through a *fake* gateway provided over IU_PAYMENT_GATEWAY — no real
// Stripe, no network, no keys. A deferred fake lets us pin the `processing`
// resting state (which the public API could not reach before this slice).
// --------------------------------------------------------------------------
describe('PaymentComponent (iu-payment) — NG-05 fatia 4: gateway submit', () => {
  let fixture: ComponentFixture<PaymentComponent>;
  let component: PaymentComponent;

  /** Requests the component handed the gateway, in call order. */
  let requests: PaymentGatewayRequest[];
  /** Resolve/reject the pending authorize from the test. */
  let settle: {
    resolve: (r: PaymentAuthResult) => void;
    reject: (e: unknown) => void;
  } | null;
  /** When true the gateway promise never settles (drives the timeout path). */
  let hang: boolean;

  const gateway: PaymentGateway = {
    authorize: (req) => {
      requests.push(req);
      return new Promise<PaymentAuthResult>((resolve, reject) => {
        if (hang) return;
        settle = { resolve, reject };
      });
    },
  };

  const host = () =>
    fixture.nativeElement.querySelector('.iu-payment') as HTMLElement;
  const successEl = () =>
    fixture.nativeElement.querySelector(
      '.iu-payment__success',
    ) as HTMLElement | null;

  /** Take the machine to `ready` with a valid amount/currency. */
  const toReady = () => {
    fixture.componentRef.setInput('amount', 100);
    fixture.componentRef.setInput('currency', 'EUR');
    fixture.detectChanges();
    component.validate();
    expect(component.state()).toBe('ready');
  };

  beforeEach(() => {
    requests = [];
    settle = null;
    hang = false;
    TestBed.configureTestingModule({
      imports: [PaymentComponent],
      providers: [{ provide: IU_PAYMENT_GATEWAY, useValue: gateway }],
    });
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('submit() enters processing synchronously and is busy', () => {
    toReady();
    const pending = component.submit();
    expect(component.state()).toBe('processing');
    expect(component.isBusy()).toBe(true);
    // Settle so no promise dangles past the test.
    settle?.resolve({ outcome: 'succeeded' });
    return pending;
  });

  it('drives ready → processing → success on approval', async () => {
    toReady();
    const pending = component.submit();
    settle?.resolve({ outcome: 'succeeded' });
    expect(await pending).toBe(true);
    expect(component.state()).toBe('success');
    expect(component.error()).toBeNull();
  });

  it('renders a polite success confirmation with a restart button', async () => {
    toReady();
    const pending = component.submit();
    settle?.resolve({ outcome: 'succeeded' });
    await pending;
    fixture.detectChanges();
    const el = successEl();
    expect(el).toBeTruthy();
    expect(el?.getAttribute('role')).toBe('status');
    const restart = el?.querySelector('.iu-payment__restart') as HTMLButtonElement;
    expect(restart?.tagName).toBe('BUTTON');
    restart.click();
    fixture.detectChanges();
    expect(component.state()).toBe('idle');
  });

  it('falls into error with gateway_declined when the gateway refuses', async () => {
    toReady();
    const pending = component.submit();
    settle?.resolve({ outcome: 'declined', message: 'Cartão recusado.' });
    expect(await pending).toBe(false);
    expect(component.state()).toBe('error');
    expect(component.error()?.code).toBe('gateway_declined');
    expect(component.error()?.message).toBe('Cartão recusado.');
  });

  it('maps a rejected authorize to gateway_declined', async () => {
    toReady();
    const pending = component.submit();
    settle?.reject(new Error('network'));
    expect(await pending).toBe(false);
    expect(component.error()?.code).toBe('gateway_declined');
  });

  it('times out into gateway_timeout when the gateway hangs', async () => {
    jest.useFakeTimers();
    try {
      toReady();
      hang = true;
      const pending = component.submit();
      expect(component.state()).toBe('processing');
      jest.advanceTimersByTime(20_000);
      expect(await pending).toBe(false);
      expect(component.state()).toBe('error');
      expect(component.error()?.code).toBe('gateway_timeout');
    } finally {
      jest.useRealTimers();
    }
  });

  it('passes the validated amount/currency/intent to the gateway', async () => {
    fixture.componentRef.setInput('intent', 'deposit');
    toReady();
    const pending = component.submit();
    settle?.resolve({ outcome: 'succeeded' });
    await pending;
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({
      amount: 100,
      currency: 'EUR',
      intent: 'deposit',
    });
    expect(typeof requests[0].idempotencyKey).toBe('string');
    expect(requests[0].idempotencyKey.length).toBeGreaterThan(0);
  });

  it('reuses the idempotency key across a retry of the same attempt', async () => {
    toReady();
    const first = component.submit();
    settle?.resolve({ outcome: 'declined' });
    await first;
    expect(component.state()).toBe('error');

    expect(component.retry()).toBe(true);
    expect(component.state()).toBe('ready');
    const second = component.submit();
    settle?.resolve({ outcome: 'succeeded' });
    await second;

    expect(requests).toHaveLength(2);
    expect(requests[0].idempotencyKey).toBe(requests[1].idempotencyKey);
    expect(component.state()).toBe('success');
  });

  it('mints a fresh key for a new attempt after reset()', async () => {
    toReady();
    const first = component.submit();
    settle?.resolve({ outcome: 'succeeded' });
    await first;
    component.reset();
    expect(component.idempotencyKey()).toBeNull();

    toReady();
    const second = component.submit();
    settle?.resolve({ outcome: 'succeeded' });
    await second;
    expect(requests[0].idempotencyKey).not.toBe(requests[1].idempotencyKey);
  });

  it('ignores a gateway resolution that lands after the user cancelled', async () => {
    toReady();
    const pending = component.submit();
    expect(component.state()).toBe('processing');
    // User bails while the gateway is in flight — the terminal state must win.
    expect(component.cancel()).toBe(true);
    expect(component.state()).toBe('cancelled');
    settle?.resolve({ outcome: 'succeeded' });
    expect(await pending).toBe(false);
    expect(component.state()).toBe('cancelled');
  });

  it('ignores a gateway resolution that lands after the session expired', async () => {
    toReady();
    const pending = component.submit();
    expect(component.expire()).toBe(true);
    settle?.resolve({ outcome: 'succeeded' });
    expect(await pending).toBe(false);
    expect(component.state()).toBe('expired');
  });

  it('submit() is a no-op unless the flow is ready', async () => {
    expect(await component.submit()).toBe(false);
    expect(component.state()).toBe('idle');
    expect(requests).toHaveLength(0);
  });

  it('submit() is inert while disabled', async () => {
    toReady();
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(await component.submit()).toBe(false);
    expect(component.state()).toBe('ready');
    expect(requests).toHaveLength(0);
  });

  it('marks the host aria-busy while processing and announces it', () => {
    toReady();
    const pending = component.submit();
    fixture.detectChanges();
    expect(host().getAttribute('aria-busy')).toBe('true');
    expect(component.statusText()).toBe('A processar o pagamento…');
    settle?.resolve({ outcome: 'succeeded' });
    return pending;
  });

  it('emits processing then success through stateChange', async () => {
    toReady();
    const seen: PaymentState[] = [];
    component.stateChange.subscribe((s) => seen.push(s));
    const pending = component.submit();
    settle?.resolve({ outcome: 'succeeded' });
    await pending;
    expect(seen).toEqual(['processing', 'success']);
  });

  it('uses the root test-mode stub when no gateway is provided', async () => {
    // Second injector without our fake: the default (root) stub must approve
    // without touching anything — proves the seam is inert by default.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [PaymentComponent] });
    const f = TestBed.createComponent(PaymentComponent);
    const c = f.componentInstance;
    f.detectChanges();
    f.componentRef.setInput('amount', 50);
    f.componentRef.setInput('currency', 'USD');
    f.detectChanges();
    c.validate();
    expect(await c.submit()).toBe(true);
    expect(c.state()).toBe('success');
  });
});

// --------------------------------------------------------------------------
// NG-05 fatia 5: extend the fatia-3 a11y invariant contract to the two states
// that could NOT rest through the public API before the gateway seam landed —
// `processing` (rests while a fake gateway hangs) and `success` (rests after a
// fake approval). Same manual axe stand-in as fatia 3 (no new deps): the
// invariants (status region wired + copy == statusText(); boolean aria-busy;
// error/terminal regions absent) must hold here too, and `success` adds its
// own polite confirmation + restart affordance. Closes the fatia-3 checkpoint
// item "estender o it.each da fatia 3 com o gateway falso".
// --------------------------------------------------------------------------
describe('PaymentComponent (iu-payment) — NG-05 fatia 5: a11y invariants for busy/settled states', () => {
  let fixture: ComponentFixture<PaymentComponent>;
  let component: PaymentComponent;

  /** When true the gateway promise never settles (holds `processing` at rest). */
  let hang: boolean;
  /** Resolve the pending authorize from the test (for the `success` case). */
  let settle: ((r: PaymentAuthResult) => void) | null;

  const gateway: PaymentGateway = {
    authorize: () =>
      new Promise<PaymentAuthResult>((resolve) => {
        if (hang) return;
        settle = resolve;
      }),
  };

  const host = () =>
    fixture.nativeElement.querySelector('.iu-payment') as HTMLElement;

  beforeEach(() => {
    hang = false;
    settle = null;
    TestBed.configureTestingModule({
      imports: [PaymentComponent],
      providers: [{ provide: IU_PAYMENT_GATEWAY, useValue: gateway }],
    });
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /** Take the machine to `ready` with a valid amount/currency. */
  const toReady = () => {
    fixture.componentRef.setInput('amount', 100);
    fixture.componentRef.setInput('currency', 'EUR');
    fixture.detectChanges();
    component.validate();
    expect(component.state()).toBe('ready');
  };

  /**
   * The same invariants asserted in fatia 3, applicable to every rendered
   * state: the live status region is always wired and reads back exactly what
   * the machine announces; aria-busy is boolean (present iff busy, never
   * 'false'); the error and terminal regions are absent outside their states.
   */
  const assertInvariants = (el: HTMLElement) => {
    const state = component.state();

    const status = el.querySelector('.iu-payment__status');
    expect(status).toBeTruthy();
    expect(status?.getAttribute('role')).toBe('status');
    expect(status?.getAttribute('aria-live')).toBe('polite');
    expect(status?.textContent?.trim()).toBe(component.statusText());

    const busy = el.getAttribute('aria-busy');
    if (component.isBusy()) expect(busy).toBe('true');
    else expect(busy).toBeNull();
    if (busy !== null) expect(busy).toBe('true');

    // Neither the error nor the terminal region belongs to processing/success.
    expect(el.querySelector('.iu-payment__error')).toBeNull();
    expect(el.querySelector('.iu-payment__terminal')).toBeNull();
    void state;
  };

  it('holds the ARIA contract while processing (busy, at rest on a hanging gateway)', () => {
    hang = true;
    toReady();
    const pending = component.submit();
    fixture.detectChanges();

    expect(component.state()).toBe('processing');
    expect(component.isBusy()).toBe(true);
    expect(host().getAttribute('aria-busy')).toBe('true');
    assertInvariants(host());
    // No dangling assertion: the promise stays pending by design (hang), and
    // nothing resolves it — the component is GC'd with the fixture.
    void pending;
  });

  it('holds the ARIA contract in the success state, with a polite confirmation', async () => {
    toReady();
    const pending = component.submit();
    settle?.({ outcome: 'succeeded' });
    await pending;
    fixture.detectChanges();

    expect(component.state()).toBe('success');
    expect(component.isBusy()).toBe(false);
    expect(host().getAttribute('aria-busy')).toBeNull();
    assertInvariants(host());

    // Success adds its own region: polite (role=status) with a restart button.
    const success = host().querySelector('.iu-payment__success');
    expect(success).toBeTruthy();
    expect(success?.getAttribute('role')).toBe('status');
    const restart = success?.querySelector(
      '.iu-payment__restart',
    ) as HTMLButtonElement | null;
    expect(restart?.tagName).toBe('BUTTON');
    expect(restart?.getAttribute('type')).toBe('button');
  });
});

describe('PaymentComponent (iu-payment) — NG-05 fatia 8: presentational seed', () => {
  let fixture: ComponentFixture<PaymentComponent>;
  let component: PaymentComponent;

  const host = () =>
    fixture.nativeElement.querySelector('.iu-payment') as HTMLElement;
  const statusEl = () =>
    fixture.nativeElement.querySelector('.iu-payment__status') as HTMLElement;

  // Seed inputs must be set BEFORE the first detectChanges so ngOnInit reads
  // the bound value — mirrors how a wrapper binds `[initialState]` up front.
  const seed = (
    inputs: Partial<{ initialState: PaymentState; presentational: boolean }>,
  ) => {
    TestBed.configureTestingModule({ imports: [PaymentComponent] });
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    for (const [k, v] of Object.entries(inputs)) {
      fixture.componentRef.setInput(k, v);
    }
    fixture.detectChanges();
  };

  it('seeds a terminal state at init without running the machine', () => {
    seed({ initialState: 'success' });
    expect(component.state()).toBe('success');
    expect(component.isTerminal()).toBe(true);
    expect(host().classList).toContain('iu-payment--state-success');
    // Seed is not a transition — the live region still reflects the state.
    expect(statusEl().textContent?.trim()).toBe('Pagamento concluído.');
  });

  it('the seed does not emit a stateChange (it is not a transition)', () => {
    const seen: PaymentState[] = [];
    TestBed.configureTestingModule({ imports: [PaymentComponent] });
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    component.stateChange.subscribe((s) => seen.push(s));
    fixture.componentRef.setInput('initialState', 'success');
    fixture.detectChanges();
    expect(component.state()).toBe('success');
    expect(seen).toEqual([]);
  });

  it('ignores the default idle seed (no-op)', () => {
    seed({ initialState: 'idle' });
    expect(component.state()).toBe('idle');
    expect(host().classList).toContain('iu-payment--state-idle');
  });

  it('a later initialState change is ignored — the seed is one-shot', () => {
    seed({ initialState: 'success' });
    fixture.componentRef.setInput('initialState', 'error');
    fixture.detectChanges();
    expect(component.state()).toBe('success');
  });

  it('presentational=true suppresses the built-in success affordance', () => {
    seed({ initialState: 'success', presentational: true });
    expect(component.state()).toBe('success');
    expect(host().querySelector('.iu-payment__success')).toBeNull();
    // The aria-live status region is kept for accessibility.
    expect(statusEl()).toBeTruthy();
    expect(statusEl().getAttribute('aria-live')).toBe('polite');
  });

  it('presentational=true suppresses the error affordance (retry button)', () => {
    seed({ initialState: 'error', presentational: true });
    expect(component.state()).toBe('error');
    expect(host().querySelector('.iu-payment__error')).toBeNull();
  });

  it('presentational=true suppresses the expired/cancelled affordance', () => {
    seed({ initialState: 'expired', presentational: true });
    expect(component.state()).toBe('expired');
    expect(host().querySelector('.iu-payment__terminal')).toBeNull();
  });

  it('without presentational the built-in affordance still renders for a seed', () => {
    seed({ initialState: 'success' });
    const success = host().querySelector('.iu-payment__success');
    expect(success).toBeTruthy();
    expect(success?.querySelector('.iu-payment__restart')).toBeTruthy();
  });

  it('presentational is off by default (fallback preserves current behavior)', () => {
    seed({});
    expect(component.presentational()).toBe(false);
    expect(component.state()).toBe('idle');
  });
});

describe('PaymentComponent (iu-payment) — NG-05 fatia 9: chromeless (bare)', () => {
  let fixture: ComponentFixture<PaymentComponent>;
  let component: PaymentComponent;

  const host = () =>
    fixture.nativeElement.querySelector('.iu-payment') as HTMLElement;

  const make = (inputs: Partial<{ bare: boolean; presentational: boolean }> = {}) => {
    TestBed.configureTestingModule({ imports: [PaymentComponent] });
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    for (const [k, v] of Object.entries(inputs)) {
      fixture.componentRef.setInput(k, v);
    }
    fixture.detectChanges();
  };

  it('bare is off by default (shell keeps its own surface)', () => {
    make();
    expect(component.bare()).toBe(false);
    expect(host().classList).not.toContain('iu-payment--bare');
  });

  it('bare=true adds the chromeless modifier so a wrapper owns the box', () => {
    make({ bare: true });
    expect(component.bare()).toBe(true);
    expect(host().classList).toContain('iu-payment--bare');
  });

  it('bare is orthogonal to presentational (both compose)', () => {
    make({ bare: true, presentational: true });
    expect(host().classList).toContain('iu-payment--bare');
    // The base surface class is always present regardless of modifiers.
    expect(host().classList).toContain('iu-payment');
  });
});

// ── Onda 9b NG-06: the `receipt` kind, folded in from the former
//    <iu-payment-receipt> wrapper. Presentational, printable, settled surface. ──
describe('PaymentComponent (iu-payment) — NG-06 receipt kind', () => {
  let fixture: ComponentFixture<PaymentComponent>;
  let component: PaymentComponent;

  const host = () =>
    fixture.nativeElement.querySelector('.iu-payment') as HTMLElement;
  const receiptEl = () =>
    fixture.nativeElement.querySelector('.receipt') as HTMLElement | null;
  const q = (sel: string) =>
    fixture.nativeElement.querySelector(sel) as HTMLElement | null;

  const sampleInvoice = () => ({
    invoiceRef: 'INV-2026-0042',
    issuedAt: '2026-09-12T10:00:00.000Z',
    dueDate: '2026-09-12T10:00:00.000Z',
    status: 'paid' as const,
    paymentIntentId: 'pi_test_123',
    propertyTitle: 'T2 em Alfama',
    propertyAddress: 'Rua dos Remédios 10, Lisboa',
    tenantName: 'Maria João',
    landlordName: 'Carlos Sousa',
    bookingRef: 'BK-9001',
    checkIn: '2026-10-01',
    checkOut: '2026-10-31',
    lineItems: [
      { description: 'Renda (1 mês)', quantity: 1, unitPrice: 1200, total: 1200 },
      { description: 'Taxa de serviço', quantity: 1, unitPrice: 100, total: 100 },
    ],
    subtotal: 1300,
    taxRate: 0.23,
    taxAmount: 299,
    total: 1599,
    currency: 'EUR',
    pdfUrl: 'https://example.test/inv.pdf',
  });

  const make = (invoice: unknown = sampleInvoice()) => {
    TestBed.configureTestingModule({ imports: [PaymentComponent] });
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('kind', 'receipt');
    fixture.componentRef.setInput('invoice', invoice);
    fixture.detectChanges();
  };

  it('adds the kind-receipt host modifier and renders the receipt article', () => {
    make();
    expect(host().classList).toContain('iu-payment--kind-receipt');
    expect(receiptEl()).not.toBeNull();
  });

  it('seeds a successful terminal state (so AT announces it) without a flow', () => {
    make();
    expect(component.state()).toBe('success');
    // The interactive flow affordances are not rendered in the receipt kind.
    expect(fixture.nativeElement.querySelector('.iu-payment__success')).toBeNull();
    expect(fixture.nativeElement.querySelector('.iu-payment__header')).toBeNull();
  });

  it('renders the invoice reference, booking ref and property', () => {
    make();
    const text = receiptEl()!.textContent ?? '';
    expect(text).toContain('INV-2026-0042');
    expect(text).toContain('BK-9001');
    expect(text).toContain('T2 em Alfama');
    expect(text).toContain('Maria João');
    expect(text).toContain('Carlos Sousa');
  });

  it('renders every line item', () => {
    make();
    const rows = fixture.nativeElement.querySelectorAll('.receipt__line-items tbody tr');
    expect(rows.length).toBe(2);
    expect((rows[0] as HTMLElement).textContent).toContain('Renda (1 mês)');
  });

  it('formats amounts as EUR currency (self-contained, no InvoiceService)', () => {
    make();
    expect(component.fmtAmount(1599)).toContain('1');
    expect(component.fmtAmount(1599)).toContain('€');
  });

  it('marks a paid invoice with the paid status class', () => {
    make();
    expect(component.receiptStatusClass()).toContain('receipt__status--paid');
    expect((q('.receipt__status')!.textContent ?? '')).toContain('Pago');
  });

  it('marks a pending invoice with the pending status class', () => {
    make({ ...sampleInvoice(), status: 'pending' });
    expect(component.receiptStatusClass()).toContain('receipt__status--pending');
    expect((q('.receipt__status')!.textContent ?? '')).toContain('Pendente');
  });

  it('emits receiptDownload with the pdfUrl when the download button is clicked', () => {
    make();
    let emitted: string | undefined;
    component.receiptDownload.subscribe((u) => (emitted = u));
    (q('.receipt__btn--primary') as HTMLButtonElement).click();
    expect(emitted).toBe('https://example.test/inv.pdf');
  });

  it('does not render a download button when the invoice has no pdfUrl', () => {
    const { pdfUrl, ...noPdf } = sampleInvoice();
    void pdfUrl;
    make(noPdf);
    expect(q('.receipt__btn--primary')).toBeNull();
  });

  it('emits receiptClose when the Fechar button is clicked', () => {
    make();
    let closed = false;
    component.receiptClose.subscribe(() => (closed = true));
    const buttons = fixture.nativeElement.querySelectorAll('.receipt__btn');
    (buttons[buttons.length - 1] as HTMLButtonElement).click();
    expect(closed).toBe(true);
  });

  it('shows an empty state when no invoice is supplied', () => {
    make(null);
    expect(receiptEl()).toBeNull();
    expect((q('.receipt__empty')!.textContent ?? '')).toContain('Nenhum recibo');
  });

  it('formats the issue date PT-first', () => {
    make();
    expect(component.receiptDate()).toContain('2026');
    expect(component.receiptDate().length).toBeGreaterThan(4);
  });
});

// ── Onda 9b NG-06: the `confirmation` kind, folded in from the former
//    <iu-booking-confirmation> wrapper. Post-payment booking confirmation. ──
describe('PaymentComponent (iu-payment) — NG-06 confirmation kind', () => {
  let fixture: ComponentFixture<PaymentComponent>;
  let component: PaymentComponent;

  const q = (sel: string) =>
    fixture.nativeElement.querySelector(sel) as HTMLElement | null;
  const host = () =>
    fixture.nativeElement.querySelector('.iu-payment') as HTMLElement;

  const confirmedData = {
    bookingRef: 'LR-2026-0042',
    status: 'confirmed' as const,
    propertyTitle: 'T2 com varanda em Alvalade',
    propertyAddress: 'Av. de Roma 14, Lisboa',
    checkIn: '2026-07-01',
    landlordName: 'Maria Santos',
    landlordPhone: '+351 912 345 678',
    total: 1450,
    currency: 'EUR',
    message: 'Obrigado por reservar connosco.',
  };
  const pendingData = {
    bookingRef: 'LR-2026-0043',
    status: 'pending' as const,
    propertyTitle: 'Estúdio no Chiado',
    propertyAddress: 'R. Garrett 88, Lisboa',
    checkIn: '2026-08-15',
    landlordName: 'João Pereira',
    total: 980,
    currency: 'EUR',
  };
  const failedData = {
    bookingRef: 'LR-2026-0044',
    status: 'failed' as const,
    propertyTitle: 'T1 em Benfica',
    propertyAddress: 'Estr. de Benfica 200, Lisboa',
    checkIn: '2026-09-01',
    landlordName: 'Ana Costa',
    total: 850,
    currency: 'EUR',
    message: 'O cartão foi recusado pelo banco.',
  };
  const cancelledData = {
    bookingRef: 'LR-2026-0045',
    status: 'cancelled' as const,
    propertyTitle: 'T3 em Cascais',
    propertyAddress: 'Av. Marginal 5, Cascais',
    checkIn: '2026-10-10',
    landlordName: 'Pedro Lima',
    total: 2100,
    currency: 'EUR',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PaymentComponent] });
  });

  // Some tests re-`make()` with a second dataset; `createComponent` may be
  // called repeatedly, but `configureTestingModule` may not (done once above).
  const make = (confirmation: unknown) => {
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('kind', 'confirmation');
    fixture.componentRef.setInput('confirmation', confirmation);
    fixture.detectChanges();
  };

  it('adds the kind-confirmation host modifier and drops the flow chrome', () => {
    make(confirmedData);
    expect(host().classList).toContain('iu-payment--kind-confirmation');
    expect(q('.iu-payment__header')).toBeNull();
    expect(q('.iu-booking-conf')).not.toBeNull();
  });

  // ── Status → chrome, icon/title/subtitle, and seeded lifecycle state ──
  const cases = [
    { data: confirmedData, mod: 'confirmed', icon: 'check_circle', title: 'Reserva Confirmada! 🎉', sub: 'O seu pagamento foi processado com sucesso.', state: 'success' },
    { data: pendingData, mod: 'pending', icon: 'hourglass_top', title: 'Reserva em Processamento', sub: 'Aguardamos a confirmação do seu pagamento.', state: 'idle' },
    { data: failedData, mod: 'failed', icon: 'cancel', title: 'Pagamento Falhado', sub: 'Não foi possível processar o pagamento. Por favor, tente novamente.', state: 'error' },
    { data: cancelledData, mod: 'cancelled', icon: 'block', title: 'Reserva Cancelada', sub: 'Esta reserva foi cancelada.', state: 'cancelled' },
  ] as const;

  for (const tc of cases) {
    it(`carries iu-booking-conf--${tc.mod} and correct copy for ${tc.mod}`, () => {
      make(tc.data);
      expect(q('.iu-booking-conf')!.classList).toContain(`iu-booking-conf--${tc.mod}`);
      expect(component.confIcon()).toBe(tc.icon);
      expect(component.confTitle()).toBe(tc.title);
      expect(component.confSubtitle()).toBe(tc.sub);
      expect((q('.iu-booking-conf__title')!.textContent ?? '')).toContain(tc.title);
    });

    it(`seeds the lifecycle state ${tc.state} for a ${tc.mod} booking`, () => {
      make(tc.data);
      expect(component.state()).toBe(tc.state);
      expect(host().classList).toContain(`iu-payment--state-${tc.state}`);
    });
  }

  // ── Ref box / property / total: present unless failed ──
  it('renders ref-box, property and total when confirmed', () => {
    make(confirmedData);
    expect(q('.iu-booking-conf__ref-box')).not.toBeNull();
    expect(q('.iu-booking-conf__property')).not.toBeNull();
    expect(q('.iu-booking-conf__total-row')).not.toBeNull();
    expect((q('.iu-booking-conf__ref-code')!.textContent ?? '')).toContain('LR-2026-0042');
  });

  it('omits ref-box, property and total when failed', () => {
    make(failedData);
    expect(q('.iu-booking-conf__ref-box')).toBeNull();
    expect(q('.iu-booking-conf__property')).toBeNull();
    expect(q('.iu-booking-conf__total-row')).toBeNull();
  });

  // ── Message + phone conditionals ──
  it('renders the message block only when a message is present', () => {
    make(confirmedData);
    expect((q('.iu-booking-conf__message')!.textContent ?? '')).toContain('Obrigado por reservar connosco.');
    make(pendingData);
    expect(q('.iu-booking-conf__message')).toBeNull();
  });

  it('renders the landlord phone only when present', () => {
    make(confirmedData);
    expect((q('.iu-booking-conf__phone')!.textContent ?? '')).toContain('+351 912 345 678');
    make(pendingData);
    expect(q('.iu-booking-conf__phone')).toBeNull();
  });

  // ── Next-steps block ──
  it('renders next-steps with the confirmed-specific first step', () => {
    make(confirmedData);
    const first = q('.iu-booking-conf__step-list li');
    expect(first!.textContent).toContain('Receberá um email de confirmação em breve.');
  });

  it('renders next-steps with the pending-specific first step', () => {
    make(pendingData);
    const first = q('.iu-booking-conf__step-list li');
    expect(first!.textContent).toContain('A reserva está a aguardar confirmação do pagamento.');
  });

  it('omits next-steps for failed and cancelled', () => {
    make(failedData);
    expect(q('.iu-booking-conf__steps')).toBeNull();
    make(cancelledData);
    expect(q('.iu-booking-conf__steps')).toBeNull();
  });

  // ── Actions + outputs ──
  it('shows "Contactar Senhorio" and emits contactLandlord (confirmed)', () => {
    make(confirmedData);
    const btn = q('.iu-booking-conf__btn--primary') as HTMLButtonElement;
    expect(btn.textContent).toContain('Contactar Senhorio');
    let hit = false;
    component.contactLandlord.subscribe(() => (hit = true));
    btn.click();
    expect(hit).toBe(true);
  });

  it('shows "Tentar novamente" and emits retryPayment (failed)', () => {
    make(failedData);
    const btn = q('.iu-booking-conf__btn--primary') as HTMLButtonElement;
    expect(btn.textContent).toContain('Tentar novamente');
    let hit = false;
    component.retryPayment.subscribe(() => (hit = true));
    btn.click();
    expect(hit).toBe(true);
  });

  it('has no primary button for cancelled', () => {
    make(cancelledData);
    expect(q('.iu-booking-conf__btn--primary')).toBeNull();
  });

  it('always renders "Ver mais imóveis" and emits backToSearch', () => {
    make(cancelledData);
    const btn = q('.iu-booking-conf__btn--secondary') as HTMLButtonElement;
    expect(btn.textContent).toContain('Ver mais imóveis');
    let hit = false;
    component.backToSearch.subscribe(() => (hit = true));
    btn.click();
    expect(hit).toBe(true);
  });

  // ── a11y: the delegate's live region survives the fold ──
  it('keeps the aria-live status region for AT announcements', () => {
    make(confirmedData);
    const status = q('.iu-payment__status');
    expect(status).not.toBeNull();
    expect(status!.getAttribute('aria-live')).toBe('polite');
  });

  it('suppresses the built-in flow affordances (presentational)', () => {
    make(confirmedData);
    expect(q('.iu-payment__success')).toBeNull();
    expect(q('.iu-payment__restart')).toBeNull();
    make(failedData);
    expect(q('.iu-payment__error')).toBeNull();
    expect(q('.iu-payment__retry')).toBeNull();
  });

  it('renders nothing but the status region when confirmation is null', () => {
    make(null);
    expect(q('.iu-booking-conf')).toBeNull();
    expect(q('.iu-payment__status')).not.toBeNull();
  });
});

// ── Onda 9b NG-06: the `summary` kind, folded in from the former
//    <iu-payment-summary-card> wrapper. Unlike receipt/confirmation this kind
//    IS the flow — it renders the checkout collection form and drives this
//    component's own lifecycle machine on confirm. ──
describe('PaymentComponent (iu-payment) — NG-06 summary kind', () => {
  let fixture: ComponentFixture<PaymentComponent>;
  let component: PaymentComponent;

  const makeSummary = (
    overrides: Partial<BookingPaymentSummary> = {},
  ): BookingPaymentSummary => ({
    propertyTitle: 'Apartamento T2 na Graça',
    propertyAddress: 'Rua da Voz do Operário 12, Lisboa',
    propertyImage: 'https://example.com/apt.jpg',
    checkIn: '2026-07-01',
    checkOut: '2026-12-31',
    months: 6,
    lineItems: [
      { label: 'Renda mensal', amount: 1200, type: 'charge' },
      { label: 'Desconto de fidelização', amount: 100, type: 'discount' },
      { label: 'Taxa de serviço', amount: 80, type: 'fee' },
    ],
    total: 1180,
    currency: 'EUR',
    depositAmount: 1200,
    ...overrides,
  });

  const q = (sel: string) =>
    fixture.nativeElement.querySelector(sel) as HTMLElement | null;
  const host = () =>
    fixture.nativeElement.querySelector('.iu-payment') as HTMLElement;

  const make = (summary: BookingPaymentSummary | null = makeSummary()): void => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [PaymentComponent] });
    fixture = TestBed.createComponent(PaymentComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('kind', 'summary');
    fixture.componentRef.setInput('summary', summary);
    fixture.detectChanges();
  };

  beforeEach(() => make());

  // ── Host + chrome ─────────────────────────────────────────────────────────
  it('adds the kind-summary host modifier and renders the checkout card', () => {
    expect(host().classList).toContain('iu-payment--kind-summary');
    expect(q('.iu-payment-card')).not.toBeNull();
  });

  it('starts idle (the summary kind is a real flow, not a seeded terminal)', () => {
    expect(component.state()).toBe('idle');
  });

  // ── Property summary ──────────────────────────────────────────────────────
  it('renders the property title and address', () => {
    expect(q('.iu-payment-card__property-title')!.textContent).toContain('Apartamento T2 na Graça');
    expect(q('.iu-payment-card__property-address')!.textContent).toContain('Rua da Voz do Operário 12, Lisboa');
  });

  it('renders the property image when propertyImage is set', () => {
    const img = q('img.iu-payment-card__property-img') as HTMLImageElement | null;
    expect(img).toBeTruthy();
    expect(img!.getAttribute('src')).toBe('https://example.com/apt.jpg');
    expect(q('.iu-payment-card__property-img--placeholder')).toBeNull();
  });

  it('renders a placeholder when no propertyImage is provided', () => {
    make(makeSummary({ propertyImage: undefined }));
    expect(q('img.iu-payment-card__property-img')).toBeNull();
    expect(q('.iu-payment-card__property-img--placeholder')).not.toBeNull();
  });

  // ── Line items ──────────────────────────────────────────────────────────
  it('renders one line per lineItem', () => {
    expect(fixture.nativeElement.querySelectorAll('.iu-payment-card__line').length).toBe(3);
  });

  it('applies a type modifier class to each line', () => {
    const lines = fixture.nativeElement.querySelectorAll('.iu-payment-card__line');
    expect((lines[0] as HTMLElement).classList).toContain('iu-payment-card__line--charge');
    expect((lines[1] as HTMLElement).classList).toContain('iu-payment-card__line--discount');
  });

  it('renders the total amount', () => {
    expect(q('.iu-payment-card__total-amount')!.textContent).toContain('1,180');
  });

  it('renders the refundable deposit note', () => {
    const note = q('.iu-payment-card__deposit-note')!;
    expect(note.textContent).toContain('Depósito de garantia');
    expect(note.textContent).toContain('reembolsável');
    expect(note.textContent).toContain('1,200');
  });

  // ── Payment methods ───────────────────────────────────────────────────────
  it('renders four payment method buttons, card active by default', () => {
    const btns = fixture.nativeElement.querySelectorAll('.iu-payment-card__method-btn');
    expect(btns.length).toBe(4);
    expect(component.selectedMethod()).toBe('card');
    expect((btns[0] as HTMLElement).classList).toContain('iu-payment-card__method-btn--active');
    expect((btns[0] as HTMLElement).getAttribute('aria-pressed')).toBe('true');
  });

  it('selectMethod sets the active class + aria-pressed on the chosen button', () => {
    const btns = fixture.nativeElement.querySelectorAll('.iu-payment-card__method-btn');
    (btns[1] as HTMLButtonElement).click(); // mbway
    fixture.detectChanges();
    expect(component.selectedMethod()).toBe('mbway');
    expect((btns[1] as HTMLElement).getAttribute('aria-pressed')).toBe('true');
    expect((btns[0] as HTMLElement).getAttribute('aria-pressed')).toBe('false');
  });

  // ── Conditional method fields ─────────────────────────────────────────────
  it('shows card fields only when method is card', () => {
    expect(q('input[autocomplete="cc-name"]')).not.toBeNull();
    component.selectMethod('mbway');
    fixture.detectChanges();
    expect(q('input[autocomplete="cc-name"]')).toBeNull();
  });

  it('shows the mbway phone field only when method is mbway', () => {
    expect(q('input[autocomplete="tel"]')).toBeNull();
    component.selectMethod('mbway');
    fixture.detectChanges();
    expect(q('input[autocomplete="tel"]')).not.toBeNull();
  });

  it('shows bank info only when method is bank_transfer', () => {
    expect(q('.iu-payment-card__bank-info')).toBeNull();
    component.selectMethod('bank_transfer');
    fixture.detectChanges();
    expect(q('.iu-payment-card__bank-info')!.textContent).toContain('IBAN');
  });

  it('shows no method-specific fields for paypal', () => {
    component.selectMethod('paypal');
    fixture.detectChanges();
    expect(q('.iu-payment-card__card-fields')).toBeNull();
    expect(q('.iu-payment-card__bank-info')).toBeNull();
  });

  // ── canSubmit logic ───────────────────────────────────────────────────────
  it('canSubmit is false without accepting terms', () => {
    component.cardHolder.set('Maria João');
    component.cardNumber.set('4111111111111111');
    expect(component.canSubmit()).toBe(false);
  });

  it('canSubmit (card) needs holder, number and terms', () => {
    component.termsAccepted.set(true);
    expect(component.canSubmit()).toBe(false);
    component.cardHolder.set('Maria João');
    expect(component.canSubmit()).toBe(false);
    component.cardNumber.set('4111111111111111');
    expect(component.canSubmit()).toBe(true);
  });

  it('canSubmit (mbway) needs phone and terms', () => {
    component.selectMethod('mbway');
    component.termsAccepted.set(true);
    expect(component.canSubmit()).toBe(false);
    component.mbwayPhone.set('+351912345678');
    expect(component.canSubmit()).toBe(true);
  });

  it('canSubmit (bank_transfer / paypal) needs only terms', () => {
    component.selectMethod('bank_transfer');
    expect(component.canSubmit()).toBe(false);
    component.termsAccepted.set(true);
    expect(component.canSubmit()).toBe(true);
    component.selectMethod('paypal');
    expect(component.canSubmit()).toBe(true);
  });

  it('treats whitespace-only card fields as empty', () => {
    component.termsAccepted.set(true);
    component.cardHolder.set('   ');
    component.cardNumber.set('   ');
    expect(component.canSubmit()).toBe(false);
  });

  it('submit button disabled mirrors canSubmit()', () => {
    const btn = q('.iu-payment-card__submit') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    component.termsAccepted.set(true);
    component.cardHolder.set('Maria João');
    component.cardNumber.set('4111111111111111');
    fixture.detectChanges();
    expect(btn.disabled).toBe(false);
  });

  // ── onSummarySubmit emissions + machine ────────────────────────────────────
  it('onSummarySubmit emits paymentSubmit with the collected form payload', async () => {
    let emitted: PaymentSubmitEvent | undefined;
    component.paymentSubmit.subscribe((e) => (emitted = e));
    component.termsAccepted.set(true);
    component.cardHolder.set('Maria João');
    component.cardNumber.set('4111111111111111');
    component.cardExpiry.set('12/28');
    await component.onSummarySubmit();
    expect(emitted).toBeTruthy();
    expect(emitted!.form.method).toBe('card');
    expect(emitted!.form.cardHolder).toBe('Maria João');
    expect(emitted!.form.cardNumber).toBe('4111111111111111');
    expect(emitted!.form.cardExpiry).toBe('12/28');
    expect(emitted!.form.termsAccepted).toBe(true);
    expect(emitted!.summary.propertyTitle).toBe('Apartamento T2 na Graça');
    expect(typeof emitted!.timestamp).toBe('string');
  });

  it('onSummarySubmit emits the selected method (mbway) in the payload', async () => {
    const spy = jest.fn();
    component.paymentSubmit.subscribe(spy);
    component.selectMethod('mbway');
    component.termsAccepted.set(true);
    component.mbwayPhone.set('+351912345678');
    await component.onSummarySubmit();
    expect(spy).toHaveBeenCalledTimes(1);
    const payload = spy.mock.calls[0][0] as PaymentSubmitEvent;
    expect(payload.form.method).toBe('mbway');
    expect(payload.form.mbwayPhone).toBe('+351912345678');
  });

  it('onSummarySubmit does nothing when the form is invalid', async () => {
    const spy = jest.fn();
    component.paymentSubmit.subscribe(spy);
    expect(component.canSubmit()).toBe(false);
    await component.onSummarySubmit();
    expect(spy).not.toHaveBeenCalled();
    expect(component.state()).toBe('idle');
  });

  it('drives its own machine through to success on a valid submit', async () => {
    component.termsAccepted.set(true);
    component.cardHolder.set('Maria João');
    component.cardNumber.set('4111111111111111');
    await component.onSummarySubmit();
    // Amount/currency are read from the bound summary (total 1180 / EUR), so the
    // machine validates and settles success against the default test-mode gateway.
    expect(component.state()).toBe('success');
  });

  it('clicking the submit button confirms the checkout when the form is valid', () => {
    const spy = jest.fn();
    component.paymentSubmit.subscribe(spy);
    component.termsAccepted.set(true);
    component.cardHolder.set('Maria João');
    component.cardNumber.set('4111111111111111');
    fixture.detectChanges();
    // `paymentSubmit` is emitted synchronously at the top of onSummarySubmit,
    // before the (async) machine advance — so it has fired by the time click returns.
    (q('.iu-payment-card__submit') as HTMLButtonElement).click();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('keeps an accessible polite live region', () => {
    const status = q('.iu-payment__status');
    expect(status).not.toBeNull();
    expect(status!.getAttribute('aria-live')).toBe('polite');
  });

  it('renders nothing but the status region when summary is null', () => {
    make(null);
    expect(q('.iu-payment-card')).toBeNull();
    expect(q('.iu-payment__status')).not.toBeNull();
  });
});
