# repo_api モジュール（apps/api とモノレポ基盤）

## 概要

`repo_api` は、pnpm workspaces によるモノレポのルート設定（CI、lint/format、TypeScript 共通設定、ツールチェーン）と、Cloudflare Workers 上で動く Hono API サーバー `apps/api`（`@repo/api`）をまとめたモジュールです。API は商品管理（`product-management`）機能を提供し、Cloudflare D1 を Drizzle ORM 経由で利用します。

`apps/web`（[repo_web](repo_web.md)）とは **Hono RPC の型 `AppType`（`apps/api/src/index.ts:10`） だけ**で接続され、ランタイムコードは共有しません。

## アーキテクチャ

```mermaid
flowchart TD
    Client["HTTP クライアント / apps/web の Service Binding"] --> Index["src/index.ts (app, AppType)"]
    Index --> Route["features/product-management/route.ts (productRoute)"]
    Route --> Validator["sValidator (valibot スキーマ)"]
    Route --> Usecase["usecase/*.ts"]
    Usecase --> Domain["domain/product.ts, domain/ports.ts"]
    Usecase -. "ProductRepo (ポート)" .-> Repo["repo/index.ts createProductRepo"]
    Repo --> Table["repo/table.ts (products)"]
    Repo --> Db["lib/db.ts createDb"]
    Db --> D1[("Cloudflare D1")]
```

層の依存方向は `route → usecase → domain ← repo` です。`domain/ports.ts` が `ProductRepo`（`apps/api/src/features/product-management/domain/ports.ts:13-18`） などの関数型シグネチャを定義し、`repo/` がそれを Drizzle で実装します。ドメイン層は Cloudflare / Drizzle の型に依存しません。

## apps/api の構成要素

### エントリと公開型（`src/index.ts`）

- `new Hono<{ Bindings: Env }>().route("/", productRoute)` をチェーンで組み立て、`export default app` します。別行で `app.route(...)` すると RPC の型が落ちるため、チェーンで書く必要があります（コード中コメント）。
- `AppType = Hono<BlankEnv, ExtractSchema<typeof app>, "/">` として `Bindings`（`Env`）を落とし、Workers 固有のグローバル型が web 側へ漏れないようにしています。

### ルート（`features/product-management/route.ts`）

| メソッド/パス          | バリデーション                             | usecase                                                                                      | 成功 | 失敗      |
| ---------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------- | ---- | --------- |
| `GET /products`        | なし                                       | `getProductList`（`apps/api/src/features/product-management/usecase/get-product-list.ts:4`） | 200  | -         |
| `POST /products`       | json: `CreateProductRequestSchema`         | `createProduct`                                                                              | 201  | 400       |
| `GET /products/:id`    | param: `ProductIdParamSchema`              | `getProduct`（`apps/api/src/features/product-management/usecase/get-product.ts:5-11`）       | 200  | 400 / 404 |
| `PUT /products/:id`    | param + json: `UpdateProductRequestSchema` | `updateProduct`（`apps/api/src/features/product-management/usecase/update-product.ts:5-15`） | 200  | 400 / 404 |
| `DELETE /products/:id` | param                                      | `deleteProduct`                                                                              | 204  | 400 / 404 |

- 各ハンドラは `repoOf(c)`（`createProductRepo(createDb(c.env.DB))`）で repo を組み立てて usecase に渡します（composition root）。
- バリデーション失敗時は hook で `{ message: "リクエストが不正です" }` を 400 で返し、未存在時は `{ message: "商品が見つかりません" }` を 404 で返します。
- ステータスコードを明示しているのは、クライアント側で `res.status` による型のナローイングを効かせるためです。

### usecase（`usecase/`）

| ファイル              | 関数                             | 内容                                                                                                                                                                                                                                                                  |
| --------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `create-product.ts`   | `createProduct(repo, input)`     | `domain.createProduct` で生成し `repo.save`                                                                                                                                                                                                                           |
| `get-product-list.ts` | `getProductList(repo)`           | `repo.findAll()`                                                                                                                                                                                                                                                      |
| `get-product.ts`      | `getProduct(repo, id)`           | `findById`（`apps/api/src/features/product-management/repo/findById.ts:7-11`）。`ProductNotFoundError` なら `undefined`                                                                                                                                               |
| `update-product.ts`   | `updateProduct(repo, id, input)` | `findById`（`apps/api/src/features/product-management/repo/findById.ts:7-11`） → `changeProduct`（`apps/api/src/features/product-management/domain/product.ts:25-28`） → `save`（`apps/api/src/features/product-management/repo/save.ts:6-15`）。未存在は `undefined` |
| `delete-product.ts`   | `deleteProduct(repo, id)`        | `repo.remove` の結果が `ProductNotFoundError` でなければ `true`                                                                                                                                                                                                       |
| `schema.ts`           | valibot スキーマと DTO 型        | `ProductSchema`, `CreateProductRequestSchema`, `UpdateProductRequestSchema`, `ProductIdParamSchema`, `ProductDTO`（`apps/api/src/features/product-management/usecase/schema.ts:28`） など                                                                             |

`schema.ts` は Hono RPC 経由で web にそのまま型として渡るため、変更すると web 側の型エラーとして検出されます。

### domain（`domain/`）

- `product.ts`: ブランド型 `ProductId`、`Product` スキーマ、不変オブジェクトを返す `createProduct`（`crypto.randomUUID()` で ID 採番）と `changeProduct`（`apps/api/src/features/product-management/domain/product.ts:25-28`）。
- `ports.ts`: `ProductNotFoundError`（`better-result` の `TaggedError("ProductNotFound")`）、`FindAll`（`apps/api/src/features/product-management/domain/ports.ts:8`） / `FindById`（`apps/api/src/features/product-management/domain/ports.ts:9`） / `Save`（`apps/api/src/features/product-management/domain/ports.ts:10`） / `Remove`（`apps/api/src/features/product-management/domain/ports.ts:11`） と `ProductRepo`（`apps/api/src/features/product-management/domain/ports.ts:13-18`） 型。エラーは例外ではなく戻り値（`Product | ProductNotFoundError` など）で表現します。

### repo（`repo/`）

- `table.ts`: `products` テーブル（`id`, `name`, `price`, `image_url`）。
- `findAll.ts` / `findById.ts` / `save.ts` / `remove.ts`: `(db: Db) => Port` のファクトリ。`save`（`apps/api/src/features/product-management/repo/save.ts:6-15`） は `onConflictDoUpdate` による upsert、`remove`（`apps/api/src/features/product-management/repo/remove.ts:7-14`） は `result.meta.changes === 0` で未存在を判定します。
- `index.ts`: `createProductRepo(db)` が 4 操作をまとめて `ProductRepo`（`apps/api/src/features/product-management/domain/ports.ts:13-18`） を返します。
- `lib/db.ts`: `createDb(d1)` が `drizzle(d1)` を返し、`Db`（`apps/api/src/lib/db.ts:4`） 型を導出します。

### 更新リクエストの流れ

```mermaid
sequenceDiagram
    participant C as Client
    participant R as productRoute
    participant U as updateProduct
    participant P as ProductRepo
    participant D as D1
    C->>R: PUT /products/:id
    R->>R: sValidator(param, json)
    alt 検証失敗
        R-->>C: 400 message
    else 成功
        R->>U: repoOf(c), id, input
        U->>P: findById(id)
        P->>D: SELECT
        alt 未存在
            U-->>R: undefined
            R-->>C: 404 message
        else 存在
            U->>U: changeProduct(existing, input)
            U->>P: save(updated)
            P->>D: INSERT ... ON CONFLICT DO UPDATE
            U-->>R: ProductDTO
            R-->>C: 200 product
        end
    end
```

## 型の受け渡し（api → web）

```mermaid
flowchart LR
    Src["apps/api/src (AppType)"] --> Types["wrangler types → tsc -p tsconfig.build.json"]
    Types --> Dist["apps/api/dist-types/ (.d.ts)"]
    Dist --> Exp["exports ./app-type"]
    Exp --> Web["apps/web: hc&lt;AppType&gt;"]
```

- `apps/api/package.json` の `exports["./app-type"]` が `./dist-types/src/index.d.ts` を指します。
- `tsconfig.build.json` は `tsconfig.json` を継承し、`emitDeclarationOnly` で `dist-types` に出力します。
- `tsconfig.json` は `lib: ["ES2022"]`（DOM なし）で、ランタイム型は `wrangler types` が生成する `worker-configuration.d.ts` が供給します。パスエイリアス `@/*` は `./src/*`。

## スクリプト（`apps/api/package.json`）

| スクリプト                                         | コマンド                                                   | 用途                                                             |
| -------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------- |
| `dev`（`apps/api/package.json:12`）                | `wrangler dev`                                             | ローカル起動                                                     |
| `deploy`（`apps/api/package.json:13`）             | `wrangler deploy`                                          | デプロイ                                                         |
| `codegen`（`apps/api/package.json:14`）            | `wrangler types`                                           | Workers 型の生成                                                 |
| `build:types`                                      | `pnpm codegen && tsc -p tsconfig.build.json`               | web 向け `.d.ts` 出力                                            |
| `typecheck`（`apps/api/package.json:17`）          | `pnpm build:types`                                         | 型チェック兼 `.d.ts` 出力                                        |
| `build`（`apps/api/package.json:16`）              | `build:types` + `wrangler deploy --dry-run --outdir dist`  | ビルド検証                                                       |
| `test`（`apps/api/package.json:18`） / `test:unit` | `vitest run --passWithNoTests`                             | テスト（`vitest.config.ts` は node 環境、プロジェクト名 `unit`） |
| `db:generate`                                      | `drizzle-kit generate`                                     | マイグレーション SQL 生成                                        |
| `db:migrate` / `db:migrate:remote`                 | `wrangler d1 migrations apply DB --local` / `--remote`     | マイグレーション適用                                             |
| `db:seed`                                          | `wrangler d1 execute DB --local --file=./drizzle/seed.sql` | ローカルへのシード投入                                           |

`drizzle.config.ts` は `dialect: "sqlite"`、`schema: "./src/features/*/repo/table.ts"`、`out: "./drizzle/migrations"` です。

## モノレポ基盤

| ファイル                   | 役割                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `package.json`（ルート）   | `dev`（`package.json:7`）、`dev:api`、`build`（`package.json:9`）、`typecheck`（`package.json:11`）、`test`（`package.json:12`） は `pnpm -r` / `--filter` で各ワークスペースへ委譲。`deploy`（`package.json:10`） は api → web の順。`lint`（`package.json:13`） は `oxlint`、`format`（`package.json:14`） / `format:check` は `oxfmt`。`engines.node` は `>=22`、`packageManager` は `pnpm@11.17.0` |
| `pnpm-workspace.yaml`      | `apps/*` を対象。`allowBuilds`（esbuild, msw, workerd）、`overrides`（`glob`, `esbuild` の脆弱性対応）、`minimumReleaseAgeExclude`                                                                                                                                                                                                                                                                     |
| `tsconfig.base.json`       | `strict`、`noUncheckedIndexedAccess`、`verbatimModuleSyntax` など厳格な共通設定。各ワークスペースが `extends`                                                                                                                                                                                                                                                                                          |
| `.oxlintrc.json`           | `react` / `react-perf` プラグイン、`correctness` を error、`dist` 等を無視                                                                                                                                                                                                                                                                                                                             |
| `.oxfmtrc.json`            | `.claude/**` と `apm.lock.yaml` を整形対象から除外                                                                                                                                                                                                                                                                                                                                                     |
| `.mise.toml`               | `node = "24"`                                                                                                                                                                                                                                                                                                                                                                                          |
| `.mcp.json`                | MCP サーバー `playwright-mcp`（`npx -y @playwright/mcp`）を定義                                                                                                                                                                                                                                                                                                                                        |
| `apm.lock.yaml`            | `vercel-labs/agent-skills` の `react-best-practices` スキルのロック情報（解決コミットとデプロイ先 `.claude/skills/...`）                                                                                                                                                                                                                                                                               |
| `.github/workflows/ci.yml` | 下記 CI                                                                                                                                                                                                                                                                                                                                                                                                |

### CI（`.github/workflows/ci.yml`）

`main` への push と pull request で起動し、Node 24 と pnpm キャッシュを使って次の順に実行します。

```mermaid
flowchart LR
    A["pnpm install --frozen-lockfile"] --> B["pnpm lint"] --> C["pnpm format:check"] --> D["pnpm typecheck"] --> E["pnpm -r run test:unit"] --> F["pnpm build"]
```

api と web の契約のズレは `typecheck`（`build:types` → web の型チェック）で検出されます。

## 他モジュールとの関係

- [repo_web](repo_web.md): `@repo/api/app-type` から `AppType`（`apps/api/src/index.ts:10`） を type-only import し、`hc<AppType>` で API を呼びます。本番では `apps/web` の Worker が `/api/*` を Service Binding 経由で本 API の Worker へ転送します（`apps/web/worker/index.ts`、詳細は repo_web を参照）。

## 分からなかったこと

- `apm.lock.yaml` は出力が途中で切れており、`deployed_file_hashes` 以降の全内容は確認できていません。
- `apm.yml` と `apm` ツールの運用方針（`.claude/skills` の利用方法）はこのモジュールのコードからは分かりません。
- `drizzle/seed.sql` と `drizzle/migrations/` の中身、`wrangler.jsonc` の具体的な設定値（`database_id` など）は提供されたコードに含まれず確認していません。
- `hono@^5.0.3`、`typescript 7.1.2` などバージョン選定の理由は不明です。
