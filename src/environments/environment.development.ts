export const environment = {
  appName: 'site-frontend',
  // relative: `npm start` proxies /api to the backend (proxy.conf.json), so the browser sees one origin and no CORS
  serverUrl: '/api/v1/',
  production: false,
  i18nPrefix: '',
  defaultLanguage: 'en',
  configFile: 'assets/config.json',
  supportedLanguages: ['en'],
  keycloak: {
    // Url of the Identity Provider
    issuer: 'http://localhost:8080',
    // Realm
    realm: 'site',
    clientId: 'site-frontend',
  },
};
