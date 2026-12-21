import { SolrClientParams } from 'solr-client';
import { ModuleMetadata, Type } from '@nestjs/common';

export type SolrModuleOptions = SolrClientParams & {
  auth?: {
    basic?: {
      username: string;
      password: string;
    }
  }
}

export type SolrModuleRegisterOptions = SolrModuleOptions & {
  /**
   * If `true`, `SolrService` can be injected in every module,
   * without importing `SolrModule` again. Default: `false`.
   */
  isGlobal?: boolean;
}

export interface SolrOptionsFactory {
  createSolrOptions(): Promise<SolrModuleOptions> | SolrModuleOptions;
}

export interface SolrModuleAsyncOptions
  extends Pick<ModuleMetadata, 'imports'> {
  /**
   * If `true`, `SolrService` can be injected in every module,
   * without importing `SolrModule` again. Default: `false`.
   */
  isGlobal?: boolean;
  useExisting?: Type<SolrOptionsFactory>;
  useClass?: Type<SolrOptionsFactory>;
  useFactory?: (
    ...args: any[]
  ) => Promise<SolrModuleOptions> | SolrModuleOptions;
  inject?: any[];
}
