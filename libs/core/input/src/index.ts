// Ponto de entrada secundário 'ng-m3/input'.
// Fonte única do InputComponent: o ponto de entrada principal 'ng-m3'
// reexporta a partir daqui (não duplica o componente). Registra só os
// elementos @material/web usados pelo input, em vez do registro completo de
// '../../src/lib/material/material-web' que 'ng-m3' faz.
import './lib/material-web-input';

export * from './lib/input/input.component';
// Interno: o checkbox e o radio usam o mesmo comportamento.
export { submitFormOnEnter as ɵsubmitFormOnEnter } from './lib/submit-on-enter';
