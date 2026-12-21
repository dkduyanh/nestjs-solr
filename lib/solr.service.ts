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
    super(options);
    const basic = options?.auth?.basic;
    if (basic) {
      verifyBasicAuthCredentials(basic);
      this.basicAuth(basic.username, basic.password);
    }
  }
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
