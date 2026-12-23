// Ponto de entrada secundário 'ng-m3/button'.
// Fonte única do ButtonComponent: o ponto de entrada principal 'ng-m3'
// reexporta a partir daqui (não duplica o componente). Registra só os
// elementos @material/web usados pelo botão, em vez do registro completo de
// '../../src/lib/material/material-web' que 'ng-m3' faz.
import './lib/material-web-button';

export * from './lib/button/button.component';
