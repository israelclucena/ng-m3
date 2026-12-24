/** Par container/texto de um selo de estado, com contraste de texto ≥ 4,5:1. */
export interface StatusTone {
  readonly container: string;
  readonly onContainer: string;
}

/**
 * Selo pintado com a própria cor do estado sobre ela mesma a 13% não alcança
 * 4,5:1. Cada cor tem aqui o seu par claro/escuro, opaco, que vale em qualquer
 * superfície e nos dois temas.
 */
const TONES: Readonly<Record<string, StatusTone>> = {
  '#F9A825': { container: '#FFF8E1', onContainer: '#A26000' },
  '#E65100': { container: '#FFF3E0', onContainer: '#C54600' },
  '#388E3C': { container: '#E8F5E9', onContainer: '#2E7D32' },
  '#1976D2': { container: '#E3F2FD', onContainer: '#1565C0' },
  '#D32F2F': { container: '#FFEBEE', onContainer: '#C62828' },
  '#7B1FA2': { container: '#F3E5F5', onContainer: '#7B1FA2' },
};

const NEUTRAL: StatusTone = { container: '#F5F5F5', onContainer: '#616161' };

/** Par de cores do selo para a cor de estado dada; cor desconhecida cai no neutro. */
export function statusTone(color: string): StatusTone {
  return TONES[color.toUpperCase()] ?? NEUTRAL;
}
