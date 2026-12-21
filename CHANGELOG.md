# Changelog

1.0.3
------------------------
- Add NestJS v12 support. With NestJS 12, you need Node.js 20.19+ or 22.12+.
- Add `isGlobal` option to `register()` and `registerAsync()`. Set `isGlobal: true` to use `SolrService` in all modules, without importing `SolrModule` again.
- Security: `secure: true` now really uses HTTPS. Before, if you set `secure: true` without `tls`, requests were sent over plain HTTP. Anyone on the network could read your data and your Basic Auth password. Now `secure` and `tls` always work together: if you set one of them, HTTPS is used for all requests.
- Basic Auth: the app now stops at startup with a clear error if `username` or `password` is missing or empty, or if `username` contains `:`. Before, wrong values (for example `undefined:undefined`) were sent without any error.
- Fix: importing `SolrModule` without `register()` or `registerAsync()` no longer crashes. Default options are used.
- Fix: `registerAsync()` now shows a clear error if `useFactory`, `useClass` or `useExisting` is missing.
- Fix: types now work with NestJS 12 when your project uses `moduleResolution: nodenext` or `bundler`.

**Upgrade notes:** some wrong configs that seemed to work before will now fail:
- `secure: true`, but your Solr server does not use HTTPS: requests will fail. Remove `secure: true`, or turn on HTTPS in Solr.
- Basic Auth with a missing or empty `username` or `password`: the app will fail at startup. Check your config and environment variables.

1.0.2
------------------------
- Add Basic Authentication support
- Add NestJS v11 support
- Change License from ISC to MIT

1.0.1
------------------------
- Add NestJS v10 support

1.0.0
------------------------
- First official release