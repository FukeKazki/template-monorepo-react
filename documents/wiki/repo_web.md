# repo_web モジュール（apps/web フロントエンド）

`repo_web` は、pnpm workspaces モノレポのうち `apps/web`（React SPA）と、その周辺設定（Vite / Storybook / MSW / Cloudflare Worker / APM）をまとめたモジュールです。商品管理（`product-management`）機能を題材に、一覧・登録・詳細・編集・削除の画面を提供します。

バックエンドとは Hono RPC の型（`@repo/api/app-type` の `AppType`（`apps/api/src/index.ts:10`））だけで繋がり、ランタイムコードは共有しません。API 側の詳細は [repo_api](repo_api.md) を参照してください。

## 1. アーキテクチャ概要

```mermaid
flowchart TD
    Browser["ブラウザ"] --> Main["main.tsx"]
    Main --> Router["TanStack Router (src/routes)"]
    Main --> QC["QueryClientProvider"]
    Router --> Comp["components (product-*)"]
    Comp --> Query["query / mutation フック"]
    Query --> Client["lib/hono/client.ts (apiClient)"]
    Query --> RM["read-model (valibot)"]
    Comp --> UI["ui (shadcn/base-ui)"]
    Client -->|"本番: /api → Service Binding"| Worker["worker/index.ts"]
    Client -->|"開発: Vite proxy"| ApiDev["apps/api (localhost:8787)"]
    Client -->|"モック時: Service Worker"| MSW["MSW handlers"]
```

### レイヤ構成（`src/features/product-management/`）

| ディレクトリ  | 役割                                                                                                                                                                                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `components/` | 画面部品（`product-list-table`, `product-register-form`, `product-detail`, `product-edit-form`）と `*.stories.tsx`                                                                                                                                         |
| `query/`      | `useProductList`（`apps/web/src/features/product-management/query/use-product-list.ts:18-35`）, `useProductDetail`（`apps/web/src/features/product-management/query/use-product-detail.ts:22-67`）（TanStack Query の `useQuery` ラッパー）                |
| `mutation/`   | `useCreateProduct`（`apps/web/src/features/product-management/mutation/use-create-product.ts:21-35`）, `useUpdateProduct`（`apps/web/src/features/product-management/mutation/use-update-product.ts:22-37`）, `useDeleteProduct`（`useMutation` ラッパー） |
| `port/`       | `fetch-product-detail.ts`。取得関数の型と `ProductNotFoundError` / `FetchProductDetailError`（`apps/web/src/features/product-management/port/fetch-product-detail.ts:3-5`）                                                                                |
| `read-model/` | valibot による検証・整形（`formattedPrice` の付与）。`product-id.ts` は `ProductId` ブランド型                                                                                                                                                             |

## 2. ルーティングとページ

`src/routes/` は TanStack Router のファイルベースルーティングです（`routeTree.gen.ts` は自動生成）。

| ファイル                                                                                                          | パス                        | 内容                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `__root.tsx`                                                                                                      | -                           | `Outlet` のみのルートレイアウト                                                                                                        |
| `index.tsx` (`Home`（`apps/web/src/routes/index.tsx:9-23`）)                                                      | `/`                         | `ProductRegisterForm` と `ProductListTable`（`apps/web/src/features/product-management/components/product-list-table/index.tsx:6-26`） |
| `products.$productId.tsx`                                                                                         | `/products/$productId`      | `params.parse` で `ProductIdSchema` による検証を行い `Outlet` を描画                                                                   |
| `products.$productId.index.tsx` (`ProductDetailPage`（`apps/web/src/routes/products.$productId.index.tsx:8-16`）) | `/products/$productId/`     | `ProductDetail` コンポーネント（`apps/web/src/routes/products.$productId.index.tsx:2`）                                                |
| `products.$productId.edit.tsx` (`ProductEditPage`（`apps/web/src/routes/products.$productId.edit.tsx:8-16`）)     | `/products/$productId/edit` | `ProductEditForm`                                                                                                                      |

`main.tsx` が `QueryClient` と `RouterProvider` を組み立て、`Register`（`apps/web/src/main.tsx:11-13`） インターフェースでルーターの型を登録します。

## 3. データフロー

### 3.1 一覧・詳細の取得

```mermaid
sequenceDiagram
    participant C as Component
    participant H as useProductDetail
    participant R as useResultQuery
    participant A as apiClient
    participant M as constructProductDetail
    C->>H: useProductDetail(id)
    H->>R: queryKey productDetail, id
    R->>A: products[":id"].$get
    A-->>R: 200 / 404 / その他
    R-->>H: 値 または TaggedError (throw に変換)
    H->>M: valibot.safeParse
    M-->>H: ProductDetail または InvalidProductDetailError
    H-->>C: productDetail / error / isPending
```

- `useResultQuery`（`lib/tanstack-query/use-result-query.ts`）は、`queryFn` が「値として返す」エラー（`isTaggedError`）を `useQuery` の throw ベースの契約へ変換します。
- `fetchProductDetail`（`apps/web/src/features/product-management/query/use-product-detail.ts:11-20`） は 404 → `ProductNotFoundError`、その他非 200 → `FetchProductDetailError`（`apps/web/src/features/product-management/port/fetch-product-detail.ts:3-5`） を返します。
- `constructProductDetail`（`apps/web/src/features/product-management/read-model/product-detail.ts:29-40`） が不正データなら `InvalidProductDetailError`（`apps/web/src/features/product-management/read-model/product-detail.ts:25-27`）。コンポーネントは `instanceof` で表示を分岐します。
- `useProductList`（`apps/web/src/features/product-management/query/use-product-list.ts:18-35`） は `useQuery` を直接使い、非 200 は `FetchProductListError`（`apps/web/src/features/product-management/query/use-product-list.ts:6-8`） を throw。`constructProductList`（`apps/web/src/features/product-management/read-model/product-list.ts:33-45`） は不正な要素を `console.error` して**その要素だけ除外**します。

### 3.2 更新系とキャッシュ無効化

| フック                                                                                                | 成功ステータス | `onSuccess` の処理                                                 |
| ----------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------ |
| `useCreateProduct`（`apps/web/src/features/product-management/mutation/use-create-product.ts:21-35`） | 201            | `["productList"]` を invalidate                                    |
| `useUpdateProduct`（`apps/web/src/features/product-management/mutation/use-update-product.ts:22-37`） | 200            | `["productList"]` と `["productDetail", data.id]` を invalidate    |
| `useDeleteProduct`（`apps/web/src/features/product-management/mutation/use-delete-product.ts:18-33`） | 204            | `["productList"]` を invalidate、`["productDetail", id]` を remove |

期待外のステータスは `CreateProductError`（`apps/web/src/features/product-management/mutation/use-create-product.ts:6-8`） / `UpdateProductError`（`apps/web/src/features/product-management/mutation/use-update-product.ts:6-8`） / `DeleteProductError`（`better-result` の `TaggedError`）を throw します。型は `hono/client` の `InferRequestType` / `InferResponseType` から引きます。

### 3.3 フォーム

登録・編集フォームは `react-hook-form` + `valibotResolver` で検証します。スキーマ（`ProductRegisterFormSchema` / `ProductEditFormSchema`）は商品名の非空、価格 0 以上、画像 URL の非空かつ URL 形式を要求します。編集フォームは取得した詳細で `reset` し、更新成功後に詳細ページへ遷移します。削除は `AlertDialog`（`apps/web/src/ui/alert-dialog.tsx:6-8`） で確認後、成功時に `/` へ遷移します。

## 4. UI プリミティブ（`src/ui/`）

shadcn/ui 由来で、`@base-ui/react` を土台にしています。`button.tsx`（`cva` によるバリアント）、`input.tsx`、`label.tsx`、`alert-dialog.tsx`、`table.tsx`、および `@tanstack/react-table` を使う表示専用の `data-table.tsx`（`DataTableColumnDef`（`apps/web/src/ui/data-table.tsx:14-17`））があります。クラス結合は `lib/utils.ts` の `cn()`（`clsx` + `tailwind-merge`）です。

## 5. API クライアントと MSW

- `lib/hono/client.ts`: `hc<AppType>` で `apiClient` を生成。baseURL は `VITE_API_BASE_URL`、未設定なら `${window.location.origin}/api`。`fetch` は MSW によるパッチ後の `globalThis.fetch` を使うよう遅延解決します。
- `features/product-management/msw/examples.ts`: 例データ `PRODUCT_EXAMPLES`（3 件）。形は `InferResponseType` で API の型に縛られ、API のスキーマ変更が型エラーになります。
- `features/product-management/msw/handlers.ts`: `/api/products` 系の 5 ハンドラ `productHandlers`。状態を持たず、登録・更新・削除の結果は次の取得に反映しません。
- `lib/msw/handlers.ts`: 各 feature のハンドラを `handlers` に登録するだけのファイルです。
- `lib/msw/browser.ts`（`setupWorker`）、`lib/msw/node.ts`（`setupServer`）が同じハンドラを共有します。
- `public/mockServiceWorker.js` は MSW が生成するファイルで、手で編集しない前提です（ファイル内コメントに明記）。`package.json` の `msw.workerDirectory` が `public` を指します。

```mermaid
flowchart LR
    E["features/*/msw/examples.ts"] --> F["features/*/msw/handlers.ts"]
    F --> H["lib/msw/handlers.ts"]
    H --> B["browser.ts → dev-entry.ts (開発サーバー)"]
    H --> N["node.ts → test/setup.ts (unit)"]
    H --> S[".storybook/preview.tsx (msw-storybook-addon)"]
```

`src/dev-entry.ts` は `worker.start({ onUnhandledFrame: "bypass" })` 後に `@/main` を動的 import します。`vite.config.ts` の `dev-entry` プラグイン（`apply: "serve"`）が、`USE_MOCK` が `"false"` でない限り `index.html` の `/src/main.tsx` を `/src/dev-entry.ts` に差し替えます。

## 6. ビルド・テスト・開発設定

### vite.config.ts

- プラグイン: `tanstackRouter`（`autoCodeSplitting`）、`react`、`tailwindcss`、`dev-entry`。
- `@` エイリアスは `src` を指します。
- `server.proxy["/api"]`: 転送先は `VITE_API_PROXY_TARGET`（既定 `http://localhost:8787`）、`/api` プレフィックスを剥がします。`USE_MOCK=false` のときに実 API へ届きます。
- `test.projects`: `unit`（`src/test/setup.ts`）と `storybook`（`storybookTest` + Playwright の Chromium）。

### package.json スクリプト（`apps/web`）

| スクリプト                                                    | 内容                                                                                                              |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `dev`                                                         | `vite`                                                                                                            |
| `dev:worker`                                                  | `wrangler dev -c wrangler.jsonc -c ../api/wrangler.jsonc`（web / api Worker 同時起動）                            |
| `codegen`                                                     | `tsr generate` → `@repo/api` の `build:types` → `wrangler types`                                                  |
| `build` / `typecheck`                                         | `codegen` 後、`tsc -b tsconfig.json tsconfig.worker.json`（typecheck は `--noEmit`）。build は続けて `vite build` |
| `test` / `test:unit`                                          | `vitest run` / `vitest run --project unit`                                                                        |
| `storybook`（`apps/web/package.json:16`） / `build-storybook` | ポート 6006 で起動 / ビルド                                                                                       |
| `deploy`                                                      | `wrangler deploy`                                                                                                 |

### Storybook

`.storybook/main.ts` は `@storybook/react-vite` に docs / a11y / vitest アドオンを設定。`preview.tsx` は `withQueryClient`（`retry: false`）と、メモリ履歴の最小ルーター `withRouter` を全 Story に適用し、`mswLoader` で `handlers` を読み込みます。各 Story は `beforeEach({ msw })` で `msw.use(...)` によりローディング・404・500・不正データなどのケースを再現します。

### TypeScript

`tsconfig.json`（`src/` 用、`@/*` パスと `jsx: react-jsx`）と `tsconfig.worker.json`（`worker/` 用、`lib: ["ES2022"]` で DOM を除外）に分離されています。共通設定はルートの `tsconfig.base.json` です。

## 7. 本番 Worker（`worker/index.ts`）

```mermaid
flowchart TD
    Req["リクエスト"] --> Q{"pathname が /api または /api/ 配下か"}
    Q -->|"はい"| Strip["/api を剥がして env.API.fetch (Service Binding)"]
    Q -->|"いいえ"| Assets["env.ASSETS.fetch (静的アセット)"]
```

同一オリジンの `/api` が成立するため CORS に依存しません。Service Binding や `run_worker_first` の設定は `apps/web/wrangler.jsonc` 側にあり、その詳細は [全体像の補足](01-overview-supplement.md) とリポジトリ直下の `CLAUDE.md`（デプロイの節）を参照してください。

## 8. その他

`apm.yml` は APM プロジェクト定義で、`claude` を対象に `vercel-labs/agent-skills/skills/react-best-practices` と Playwright 系 MCP を依存に持ちます。

## 分からなかったこと

- `apps/web/wrangler.jsonc` と `src/test/setup.ts`、`src/index.css` の中身（提供コード外のため、設定値の詳細は未確認）
- `apm.yml` の `includes: auto` や `apm.lock.yaml` の解決挙動の仕様
- `useProductList`（`apps/web/src/features/product-management/query/use-product-list.ts:18-35`） が `useResultQuery`（`apps/web/src/lib/tanstack-query/use-result-query.ts:17-36`） ではなく `useQuery` を使っている設計上の理由
- `port/fetch-product-detail.ts` の `ProductDetailRecord`（`apps/web/src/features/product-management/port/fetch-product-detail.ts:11`） と API レスポンスの対応を保証する仕組み（型の構造的互換に依存していると推測されるが未確認）
