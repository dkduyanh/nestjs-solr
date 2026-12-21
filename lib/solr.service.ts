import { Inject, Injectable, Optional } from '@nestjs/common';
import { Client } from 'solr-client';
import { SOLR_MODULE_OPTIONS } from './solr.constants';
import { SolrClientParams } from 'solr-client/dist/lib/types';
import { SolrModuleOptions } from './interfaces';

@Injectable()
export class SolrService extends Client {
  constructor(
    @Optional() @Inject(SOLR_MODULE_OPTIONS) options?: SolrModuleOptions,
  ) {
    super(syncTlsOptions(options));
    const basic = options?.auth?.basic;
    if (basic) {
      verifyBasicAuthCredentials(basic);
      this.basicAuth(basic.username, basic.password);
    }
  }
}

/**
 * solr-client uses two options for HTTPS, and they do different things:
 * - `tls` decides if the connection is really encrypted.
 * - `secure` only changes the URL scheme. createAddStream() also uses it.
 * If only one of them is set, some requests (and Basic Auth credentials)
 * are sent over plain HTTP. Keep both in sync, so setting either one always
 * means a real TLS connection. An empty `tls: {}` uses Node.js defaults:
 * the certificate and the hostname are verified.
 *
 * @param options The options passed to SolrModule. They are not changed.
 * @returns The options with `secure` and `tls` in sync. A new object is
 *   returned when something had to change.
 */
function syncTlsOptions(
  options?: SolrModuleOptions,
): SolrModuleOptions | undefined {
  if (options?.secure && !options.tls) {
    return { ...options, tls: {} };
  }
  if (options?.tls && !options.secure) {
    return { ...options, secure: true };
  }
  return options;
}

/**
 * Fail fast on missing/invalid credentials (e.g. unset env vars) instead of
 * silently sending "Basic base64('undefined:undefined')".
 * Never include credential values in error messages.
 *
 * @param basic The `auth.basic` options passed to SolrModule.
 * @throws {Error} If username or password is not a non-empty string,
 *   or if username contains ":".
 */
function verifyBasicAuthCredentials(basic: {
  username?: unknown;
  password?: unknown;
}): void {
  if (typeof basic.username !== 'string' || basic.username === '') {
    throw new Error(
      'SolrModule: auth.basic.username must be a non-empty string.',
    );
  }
  // RFC 7617: the user-id must not contain a colon.
  if (basic.username.includes(':')) {
    throw new Error('SolrModule: auth.basic.username must not contain ":".');
  }
  if (typeof basic.password !== 'string' || basic.password === '') {
    throw new Error(
      'SolrModule: auth.basic.password must be a non-empty string.',
    );
  }
}
