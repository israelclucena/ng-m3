// Ponto de entrada secundário 'ng-m3/chip'.
// Fonte única do ChipComponent/ChipSetComponent: o ponto de entrada principal
// 'ng-m3' reexporta a partir daqui (não duplica o componente). Registra só os
// elementos @material/web usados pelo chip, em vez do registro completo de
// '../../src/lib/material/material-web' que 'ng-m3' faz.
import './lib/material-web-chip';

export * from './lib/chip/chip.component';
export * from './lib/chip/chip-set.component';
