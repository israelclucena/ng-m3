import nx from '@nx/eslint-plugin';
import baseConfig from '../../eslint.config.mjs';

export default [
  ...baseConfig,
  ...nx.configs['flat/angular'],
  ...nx.configs['flat/angular-template'],
  {
    files: ['**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          // Mesma correção que o component-selector abaixo: a convenção real
          // da lib é `iu` (israel-ui); `lib` nunca bateu com nenhuma diretiva
          // existente.
          prefix: ['iu', 'lib'],
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          // Real convention in this lib is `iu-` (israel-ui); `story*`/`sb-`
          // are Storybook-only helper components. The historical `lib` prefix
          // never matched the codebase, so this rule was ~167 false errors.
          prefix: ['iu', 'lib', 'story', 'storybook', 'sb'],
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['**/readme-examples/**/*.ts'],
    rules: {
      // Estes specs espelham o README e importam de 'ng-m3' (o próprio
      // pacote) para mostrar o uso real de um consumidor externo. Um
      // `eslint-disable` por linha não basta: a regra tenta montar um fix
      // sugerindo caminho relativo e, ao seguir o barrel até um reexport por
      // alias de outro entry point (`ng-m3/button` etc.), lê um caminho que
      // não existe e quebra o `eslint .` inteiro com ENOENT — então a regra
      // precisa ficar desligada para este diretório, não só a mensagem
      // suprimida.
      '@nx/enforce-module-boundaries': 'off',
    },
  },
  {
    files: ['**/*.html'],
    rules: {
      // Sem `type`, o botão é `submit`: dentro de um <form>, envia ao ser clicado.
      '@angular-eslint/template/button-has-type': 'error',
      // `iu-switch`/`iu-radio`/`iu-checkbox` wrap Material Web form-associated
      // custom elements (`md-switch`/`md-radio`/`md-checkbox`) inside a
      // `<label>` — the intended M3 pattern (clicking the text toggles the
      // control). The linter doesn't know these custom elements are controls,
      // so it flags a false positive. Whitelisting them as control components
      // keeps the a11y check meaningful while recognising the real controls.
      '@angular-eslint/template/label-has-associated-control': [
        'error',
        {
          controlComponents: ['md-switch', 'md-radio', 'md-checkbox'],
        },
      ],
    },
  },
];
