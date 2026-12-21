import { DynamicModule, Module, Provider, Type } from '@nestjs/common';
import { SOLR_MODULE_OPTIONS } from './solr.constants';
import { SolrService } from './solr.service';
import {
  SolrModuleAsyncOptions,
  SolrModuleRegisterOptions,
  SolrOptionsFactory,
} from './interfaces/solr-module-options.interface';

@Module({
  providers: [SolrService],
  exports: [SolrService],
})
export class SolrModule {
  static register(options: SolrModuleRegisterOptions): DynamicModule {
    return {
      module: SolrModule,
      global: options?.isGlobal,
      providers: [{ provide: SOLR_MODULE_OPTIONS, useValue: options }],
    };
  }

  static registerAsync(options: SolrModuleAsyncOptions): DynamicModule {
    if (
      !options ||
      (!options.useFactory && !options.useClass && !options.useExisting)
    ) {
      throw new Error(
        'SolrModule.registerAsync() requires one of "useFactory", "useClass" or "useExisting".',
      );
    }
    return {
      module: SolrModule,
      global: options.isGlobal,
      imports: options.imports || [],
      providers: [...this.createAsyncProviders(options)],
    };
  }

  private static createAsyncProviders(
    options: SolrModuleAsyncOptions,
  ): Provider[] {
    if (options.useFactory) {
      return [
        {
          provide: SOLR_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
      ];
    }
    if (options.useExisting) {
      return [this.createAsyncOptionsProvider(options.useExisting)];
    }
    if (options.useClass) {
      return [
        this.createAsyncOptionsProvider(options.useClass),
        {
          provide: options.useClass,
          useClass: options.useClass,
        },
      ];
    }
    // Not reached: registerAsync() checks this first.
    throw new Error(
      'SolrModule.registerAsync() requires one of "useFactory", "useClass" or "useExisting".',
    );
  }

  private static createAsyncOptionsProvider(
    optionsFactoryClass: Type<SolrOptionsFactory>,
  ): Provider {
    return {
      provide: SOLR_MODULE_OPTIONS,
      useFactory: async (optionsFactory: SolrOptionsFactory) =>
        await optionsFactory.createSolrOptions(),
      inject: [optionsFactoryClass],
    };
  }
}
