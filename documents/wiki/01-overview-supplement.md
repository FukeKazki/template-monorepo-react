# 1. 全体像の補足（データフローと外部連携）

## 代表的なユースケースの流れ

画面の入口は `apps/web` のコンポーネントです。ブラウザは同一オリジンの `/api` を呼び、本番では Worker が `apps/api` へ転送します。この転送経路は [overview.md](overview.md) と [repo_web.md](repo_web.md) に書いてあるため、図では「Worker」と略します。API 側の層構造は [repo_api.md](repo_api.md) を参照してください。

### 1. 商品を登録する

```mermaid
sequenceDiagram
    participant U as ユーザー
    participant F as ProductRegisterForm
    participant M as useCreateProduct
    participant W as web Worker
    participant R as productRoute
    participant S as save
    participant D as D1
    U->>F: 「登録する」を押す
    F->>M: createProduct(values)
    M->>W: POST /api/products
    W->>R: POST /products (Service Binding)
    R->>R: json を検証
    R->>S: createProduct usecase から save
    S->>D: INSERT ... ON CONFLICT DO UPDATE
    R-->>M: 201 + 商品
    M->>M: productList を invalidate
    F->>F: reset()
```

- 入口は登録フォームの送信です。`handleSubmit` が `createProduct(values)` を呼び、成功したら `reset()` します (`apps/web/src/features/product-management/components/product-register-form/index.tsx:21-24`)。
- `useCreateProduct` は `apiClient.products.$post` を呼び、201 以外は `CreateProductError` を throw します (`apps/web/src/features/product-management/mutation/use-create-product.ts:14-17`)。
- API は `POST /products` で json を検証し、201 を返します (`apps/api/src/features/product-management/route.ts:29-34`)。
- usecase はドメインで商品を生成し、`repo.save` を呼びます (`apps/api/src/features/product-management/usecase/create-product.ts:9-10`)。
- `save` は `products` テーブルへ upsert します (`apps/api/src/features/product-management/repo/save.ts:8-14`)。
- 成功後は `["productList"]` を invalidate し、一覧を再取得させます (`apps/web/src/features/product-management/mutation/use-create-product.ts:29-31`)。

### 2. 商品一覧を表示する

```mermaid
sequenceDiagram
    participant C as 一覧画面
    participant H as useProductList
    participant W as web Worker
    participant R as productRoute
    participant D as D1
    C->>H: useProductList()
    H->>W: GET /api/products
    W->>R: GET /products
    R->>D: 全件取得
    R-->>H: 200 + 商品配列
    H->>H: constructProductList で整形
    H-->>C: productList
```

- 入口は `useProductList` です。`queryKey: ["productList"]` で `apiClient.products.$get()` を呼びます (`apps/web/src/features/product-management/query/use-product-list.ts:10-11`)。
- 200 以外は `FetchProductListError` を throw します (`apps/web/src/features/product-management/query/use-product-list.ts:12-14`)。
- 取得結果は `constructProductList` で整形してから画面に渡します (`apps/web/src/features/product-management/query/use-product-list.ts:30`)。
- API 側は `GET /products` が `getProductList(repoOf(c))` を 200 で返します (`apps/api/src/features/product-management/route.ts:28`)。

### 3. 商品詳細を表示する

```mermaid
sequenceDiagram
    participant C as ProductDetail
    participant H as useProductDetail
    participant W as web Worker
    participant R as productRoute
    participant D as D1
    C->>H: useProductDetail(productId)
    H->>W: GET /api/products/:id
    W->>R: GET /products/:id
    R->>R: param を検証
    R->>D: id で検索
    alt 存在する
        R-->>H: 200 + 商品
        H->>H: constructProductDetail で整形
        H-->>C: productDetail
    else 存在しない
        R-->>H: 404 message
        H-->>C: ProductNotFoundError
    end
```

- 入口は `useProductDetail(id)` です。`queryKey: ["productDetail", id]` で `fetchProductDetail` を呼びます (`apps/web/src/features/product-management/query/use-product-detail.ts:28-31`)。
- `fetchProductDetail` は 404 を `ProductNotFoundError` にします (`apps/web/src/features/product-management/query/use-product-detail.ts:12-15`)。
- 200 の結果は `constructProductDetail` で整形します (`apps/web/src/features/product-management/query/use-product-detail.ts:51`)。
- API は param を検証し、商品がなければ 404 を返します (`apps/api/src/features/product-management/route.ts:36-47`)。
- `ProductDetail` コンポーネントはエラー型ごとに表示を分けます (`apps/web/src/features/product-management/components/product-detail/index.tsx:41-47`)。

### 4. 商品を更新する

```mermaid
sequenceDiagram
    participant U as ユーザー
    participant F as ProductEditForm
    participant M as useUpdateProduct
    participant W as web Worker
    participant R as productRoute
    participant D as D1
    U->>F: 「更新する」を押す
    F->>M: updateProduct(id と入力値)
    M->>W: PUT /api/products/:id
    W->>R: PUT /products/:id
    R->>R: param と json を検証
    R->>D: updateProduct usecase で読み書き
    R-->>M: 200 + 更新後の商品
    M->>M: productList と productDetail を invalidate
    F->>F: 詳細ページへ遷移
```

- 入口は編集フォームの送信です。`updateProduct` が成功すると詳細ページへ遷移します (`apps/web/src/features/product-management/components/product-edit-form/index.tsx:52-53`)。
- `putProduct` は `apiClient.products[":id"].$put` を呼び、200 以外は `UpdateProductError` を throw します (`apps/web/src/features/product-management/mutation/use-update-product.ts:15-18`)。
- API は param と json の両方を検証してから `updateProduct` を呼びます (`apps/api/src/features/product-management/route.ts:49-58`)。
- 未存在なら 404、存在すれば 200 を返します (`apps/api/src/features/product-management/route.ts:59-62`)。
- 成功後は一覧と該当詳細の 2 つを invalidate します (`apps/web/src/features/product-management/mutation/use-update-product.ts:31-32`)。
- API 内部の「読み出し → 変更 → 保存」の詳しい流れは [repo_api.md](repo_api.md) の「更新リクエストの流れ」にあります。

### 5. 商品を削除する

```mermaid
sequenceDiagram
    participant U as ユーザー
    participant P as ProductDetail
    participant M as useDeleteProduct
    participant W as web Worker
    participant R as productRoute
    participant D as D1
    U->>P: 確認ダイアログで「削除する」
    P->>M: deleteProduct({ id })
    M->>W: DELETE /api/products/:id
    W->>R: DELETE /products/:id
    R->>D: DELETE
    alt 削除できた
        R-->>M: 204
        M->>M: productList を invalidate、productDetail を remove
        P->>P: "/" へ遷移
    else 0 件
        R-->>M: 404 message
        M-->>P: DeleteProductError
    end
```

- 入口は確認ダイアログ内の削除ボタンです。`onDelete` が `deleteProduct` を呼び、成功したら `/` へ遷移します (`apps/web/src/features/product-management/components/product-detail/index.tsx:30-31`)。
- `useDeleteProduct` は 204 以外を `DeleteProductError` として throw します (`apps/web/src/features/product-management/mutation/use-delete-product.ts:12-15`)。
- API は削除に成功すると 204、失敗すると 404 を返します (`apps/api/src/features/product-management/route.ts:71-74`)。
- repo は DELETE の `meta.changes` が 0 なら `ProductNotFoundError` を返します (`apps/api/src/features/product-management/repo/remove.ts:9-11`)。
- 成功後は一覧を invalidate し、削除した商品の詳細キャッシュを remove します (`apps/web/src/features/product-management/mutation/use-delete-product.ts:27-28`)。

## 外部連携

### Cloudflare のバインディング

| 連携先                  | 設定                                                                        | 使われ方                                                                                                                                                                         |
| ----------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1 (`DB`)               | `apps/api/wrangler.jsonc:11-16`（`migrations_dir` は `drizzle/migrations`） | `createDb(d1)` が `drizzle(d1)` を返します (`apps/api/src/lib/db.ts:3`)。ハンドラは `c.env.DB` から repo を組み立てます (`apps/api/src/features/product-management/route.ts:22`) |
| Service Binding (`API`) | `apps/web/wrangler.jsonc:14`（接続先は `template-monorepo-api`）            | `/api` 配下のリクエストから `/api` を剥がし、`env.API.fetch` で転送します (`apps/web/worker/index.ts:4-7`)                                                                       |
| 静的アセット (`ASSETS`) | `apps/web/wrangler.jsonc:6-9`                                               | `/api` 以外のリクエストは `env.ASSETS.fetch` が返します (`apps/web/worker/index.ts:9`)                                                                                           |
| `run_worker_first`      | `apps/web/wrangler.jsonc:12`                                                | `/api/*` で SPA フォールバックより先に Worker を動かします（コメントは `apps/web/wrangler.jsonc:10-11`）                                                                         |

`wrangler.jsonc` はどちらも `observability` を有効にしています (`apps/api/wrangler.jsonc:7-9`, `apps/web/wrangler.jsonc:15`)。

### 環境変数

| 変数                    | 読む場所                            | 役割                                                               |
| ----------------------- | ----------------------------------- | ------------------------------------------------------------------ |
| `VITE_API_BASE_URL`     | `apps/web/src/lib/hono/client.ts:7` | `apiClient` の baseURL。未設定なら `${window.location.origin}/api` |
| `VITE_API_PROXY_TARGET` | `apps/web/vite.config.ts:38`        | 開発時の `/api` の転送先。未設定なら `http://localhost:8787`       |
| `USE_MOCK`              | `apps/web/vite.config.ts:24`        | `"false"` のときだけ MSW 用エントリへの差し替えをやめます          |

- `vite.config.ts` は `.env` 系ファイルと `process.env` を読みます。`process.env` の値が優先されます (`apps/web/vite.config.ts:13`)。
- `wrangler.jsonc` に `vars` や secret の設定はありません (`apps/api/wrangler.jsonc:1-18`, `apps/web/wrangler.jsonc:1-16`)。

### 開発時のリクエスト経路

開発時は `/api` の行き先が 3 通りあります。

- MSW が有効なときは、Service Worker がブラウザ内でリクエストを受けます。`/api` の proxy には届きません (`apps/web/vite.config.ts:33-35`)。
- `USE_MOCK=false` のときは、Vite が `/api` を剥がして実 API へ転送します (`apps/web/vite.config.ts:36-41`)。
- `pnpm dev:worker` は web と api の Worker を同時に起動します (`apps/web/package.json:8`)。

### 外部ライブラリ経由の連携

| ライブラリ                                    | 出典                                | 連携の内容                                                                 |
| --------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------- |
| `drizzle-orm`（`drizzle-orm/d1`）             | `apps/api/src/lib/db.ts:1`          | D1 へのクエリ実行                                                          |
| `drizzle-kit`                                 | `apps/api/drizzle.config.ts:3-7`    | `sqlite` 方言で、`src/features/*/repo/table.ts` からマイグレーションを生成 |
| `wrangler`                                    | `apps/api/package.json:21-23`       | D1 マイグレーションの適用（`--local` / `--remote`）とシード投入            |
| `hono/client`（`hc`）                         | `apps/web/src/lib/hono/client.ts:6` | API 呼び出し。型は `@repo/api/app-type` から取ります                       |
| `msw`                                         | `apps/web/package.json:59`          | 開発・テスト・Storybook でのモック API                                     |
| `@playwright`（`@vitest/browser-playwright`） | `apps/web/vite.config.ts:69`        | Storybook テストを実 Chromium で実行                                       |

CI の手順にはデプロイや外部サービスへの通知がありません (`.github/workflows/ci.yml:21-31`)。

## 分からなかったこと

- 認証・認可の仕組みは、読んだ範囲では見つかりませんでした。`apps/api/src/index.ts:6` と `apps/api/src/features/product-management/route.ts:27-76` にミドルウェアの登録は見当たりません。
- 本番の D1 の実体、マイグレーションの適用状況、`drizzle/seed.sql` の中身は確認していません。
- 各環境変数の実際の設定値は分かりません。テンプレートとして `apps/web/.env.example` があり、`.env.local` にコピーして `USE_MOCK` と `VITE_API_PROXY_TARGET` を設定する手順が書かれています（`apps/web/.env.example:1-7`。生成時はツールの秘密ファイル除外で読ませていません）。
- `getProduct`、`updateProduct`、`deleteProduct` の usecase と `findById`、`findAll` の実装は、今回あらためて読んでいません。図では `route.ts` から見える範囲に留め、内部の流れは [repo_api.md](repo_api.md) に任せています。
- MSW ハンドラの個別の挙動と `src/test/setup.ts` は、今回確認していません。
