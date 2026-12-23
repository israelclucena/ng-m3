const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config');

module.exports = withNativeFederation({
  name: 'dashboard',

  remotes: {
    'remoteProperties': 'http://localhost:4201/remoteEntry.json',
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

  skip: [
    'rxjs/ajax',
    'rxjs/fetch',
    'rxjs/testing',
    'rxjs/webSocket',
    // O app importa a biblioteca pelo código-fonte. Compartilhar também os
    // pontos de entrada dela traz uma segunda cópia do @material/web, e o
    // segundo customElements.define('md-focus-ring') derruba o app.
    /^ng-m3(\/|$)/,
  ],

  features: {
    ignoreUnusedDeps: true,
  },
});
