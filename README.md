# nestjs-solr

## Description

Solr module for Nestjs.

## Installation

```bash
npm install nestjs-solr
```

> **Note:** If you use NestJS 12, you need Node.js 20.19+ or 22.12+.

## Usage

Register `SolrModule`:

```typescript
import { SolrModule } from 'nestjs-solr';

@Module({
  imports: [
    SolrModule.register({
      host: 'localhost',
      port: '8983',
      secure: false,
      core: 'mycore',
    }),
  ],
})
export class AppModule {}
```

Inject `SolrService`:

```typescript
import { SolrService } from 'nestjs-solr';

@Injectable()
export class SearchService {
  constructor(private readonly solrService: SolrService) {}
}
```

### Options for Basic Authentication combined with a self-signed certificate (TLS)

Do not write passwords in your code. This example uses `registerAsync()` (see [Async options](#async-options)) to read the username and password from environment variables.

```typescript
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SolrModule } from 'nestjs-solr';
import * as fs from 'node:fs';

@Module({
  imports: [
    SolrModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        host: 'localhost',
        port: '8983',
        secure: true,
        tls: {
          ca: [fs.readFileSync('solr-ssl.pem')],
        },
        auth: {
          basic: {
            username: configService.getOrThrow('SOLR_USERNAME'),
            password: configService.getOrThrow('SOLR_PASSWORD'),
          },
        },
        core: 'mycore',
      }),
      inject: [ConfigService],
    }),
  ],
})
export class AppModule {}
```

> **Note about HTTPS (TLS)**
>
> - `secure: true` turns on HTTPS.
> - If you use a self-signed certificate (or your own CA), also add `tls: { ca: [...] }` like in the example above.
> - `createAddStream()` does not use `tls.ca`. If you use it with a self-signed certificate, also set the env variable `NODE_EXTRA_CA_CERTS=/path/to/solr-ssl.pem`.
> - Do not set `tls: { rejectUnauthorized: false }` or the env variable `NODE_TLS_REJECT_UNAUTHORIZED=0`. Both turn off the certificate check.
>
> See more: [Securing Solr](https://solr.apache.org/guide/solr/latest/deployment-guide/securing-solr.html)

### Async options

```typescript
@Module({
  imports: [
    SolrModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        host: configService.get('SOLR_HOST'),
        port: configService.get('SOLR_PORT'),
        core: 'mycore',
      }),
      inject: [ConfigService],
    }),
  ],
})
export class AppModule {}
```

### Use in all modules (global)

By default, every module that uses `SolrService` must import `SolrModule`.

Set `isGlobal: true` to register `SolrModule` once (for example in `AppModule`). Then you can inject `SolrService` in any module, without importing `SolrModule` again.

```typescript
@Module({
  imports: [
    SolrModule.register({
      isGlobal: true,
      host: 'localhost',
      port: '8983',
      core: 'mycore',
    }),
  ],
})
export class AppModule {}
```

With `registerAsync()`, put `isGlobal` next to `useFactory`. Do not return it from `useFactory`, because it is not read there.

```typescript
SolrModule.registerAsync({
  isGlobal: true,
  imports: [ConfigModule],
  useFactory: async (configService: ConfigService) => ({
    host: configService.get('SOLR_HOST'),
    port: configService.get('SOLR_PORT'),
    core: 'mycore',
  }),
  inject: [ConfigService],
}),
```

## Examples
```typescript
// Add a new document
const obj = await this.solrService.add({ id : 12, title_t : 'Hello', status: '1' });
console.log('Solr response:', obj);

// Search
const solrQuery = this.solrService
  .query()
  .q({ title_t: 'Hello' })
  .matchFilter('status', '1') //the fq (Filter Query)
  .fl(['title_t']) //the fl (field List)
  .start(0) //the offset where the set of returned documents should begin
  .rows(10) //the maximum number of documents returned
;
const ret = await this.solrService.search(solrQuery);
console.log('Solr response:', ret);

// Delete all documents
await this.solrService.deleteAll();
```

### Escape user input

`q()` and `matchFilter()` do not escape Solr query syntax. If you put user input into them directly, users can change your query. For example, the input `x OR *:*` returns all documents.

Escape user input with `escapeSpecialChars()`, and put it inside double quotes. The quotes make Solr read the input as one phrase, so words like `OR` and `AND` do not work as operators. Do the same for `matchFilter()`.

```typescript
const text = this.solrService.escapeSpecialChars(userInput);
const solrQuery = this.solrService
  .query()
  .q({ title_t: `"${text}"` });
```

## Known limitations

- One module can get only one `SolrService`. To use two Solr cores, register `SolrModule` in two different modules.
- On NestJS 9 and 10, two `registerAsync()` calls with the same `useFactory` code (for example, made by one helper function) are treated as one module. Then both modules get the same core. Write a separate `useFactory` for each core.

  Example (wrong on NestJS 9 and 10): both modules get the `products` core.

  ```typescript
  // One helper for all cores
  export function solrFor(core: string) {
    return SolrModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        host: config.get('SOLR_HOST'),
        core,
      }),
    });
  }

  @Module({ imports: [solrFor('products')] })
  export class ProductsModule {}

  @Module({ imports: [solrFor('users')] })
  export class UsersModule {}
  ```

  Right: write a separate `useFactory` in each module.

  ```typescript
  @Module({
    imports: [
      SolrModule.registerAsync({
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          host: config.get('SOLR_HOST'),
          core: 'products',
        }),
      }),
    ],
  })
  export class ProductsModule {}

  // Do the same in UsersModule, with core: 'users'.
  ```

## API Spec

`SolrService` extends the `Client` class from [solr-client](https://github.com/lbdremy/solr-node-client), so you can use all of its methods. `SolrModule.register()` takes the same options as `solr-client`, plus `auth` and `isGlobal`. Read more in the [solr-client README](https://github.com/lbdremy/solr-node-client#readme).

Solr Homepage: [https://solr.apache.org/](https://solr.apache.org/)

## License
Nestjs-Solr is MIT licensed.