# 3. 用語集

## 用語の表

| 用語                                        | 意味                                                                                                                                 | 出典                                                                            |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| 商品（Product）                             | このテンプレートが扱う唯一の業務エンティティです。`id`・`name`・`price`・`imageUrl` を持ちます。API のドメイン層で定義されています。 | `apps/api/src/features/product-management/domain/product.ts:6-11`               |
| product-management                          | 商品の CRUD を提供する機能ディレクトリ名です。API 側ではルートを `features/product-management/route.ts` に置きます。                 | `apps/api/src/features/product-management/route.ts:27`                          |
| ProductId                                   | 商品 ID を表すブランド型です。API 側のドメインでは `v.brand("productId")` を使い、素の文字列と区別します。                           | `apps/api/src/features/product-management/domain/product.ts:3`                  |
| ProductId（web）                            | web 側にある別定義の商品 ID ブランド型です。空文字を拒否し、ブランド名は `"ProductId"` です。ルートパラメータの検証などで使います。  | `apps/web/src/features/product-management/read-model/product-id.ts:3`           |
| name                                        | 商品名です。リクエストでは空文字を許可しません。                                                                                     | `apps/api/src/features/product-management/usecase/schema.ts:13`                 |
| price                                       | 商品の価格です。API では数値で扱います。DB では integer 列に保存します。                                                             | `apps/api/src/features/product-management/repo/table.ts:7`                      |
| imageUrl                                    | 商品画像の URL です。空でなく、URL 形式であることを要求します。DB の列名は `image_url` です。                                        | `apps/api/src/features/product-management/usecase/schema.ts:15`                 |
| formattedPrice                              | 表示用の価格文字列です。read-model が `Intl.NumberFormat("ja-JP")` で日本円表記にして付与します。画面表示用に使います。              | `apps/web/src/features/product-management/read-model/product-detail.ts:17-20`   |
| 商品一覧（ProductList）                     | 一覧画面向けの read-model です。不正な要素は `console.error` を出し、その要素だけ除外します。                                        | `apps/web/src/features/product-management/read-model/product-list.ts:33-45`     |
| 商品詳細（ProductDetail）                   | 詳細・編集画面向けの read-model です。検証後に `formattedPrice` を付けます。                                                         | `apps/web/src/features/product-management/read-model/product-detail.ts:23`      |
| read-model                                  | web 側で API のレスポンスを valibot で検証し、画面向けに整形する層です。                                                             | `apps/web/src/features/product-management/read-model/product-detail.ts:29-40`   |
| DTO（Data Transfer Object）                 | API の入出力の形です。`schema.ts` で valibot スキーマから型を導出します。変更すると web 側が型エラーになります。                     | `apps/api/src/features/product-management/usecase/schema.ts:28`                 |
| usecase                                     | API の処理単位です。route から呼ばれ、`ProductRepo` を受け取って domain を組み合わせます。例として `getProduct` があります。         | `apps/api/src/features/product-management/usecase/get-product.ts:5-8`           |
| domain                                      | API のビジネスルール層です。商品の生成（`createProduct`）と変更（`changeProduct`）を持ちます。                                       | `apps/api/src/features/product-management/domain/product.ts:20-28`              |
| port                                        | 永続化などの外部操作を関数型で表した契約です。API では `FindAll`・`FindById`・`Save`・`Remove` があります。                          | `apps/api/src/features/product-management/domain/ports.ts:8-11`                 |
| ProductRepo                                 | 4 つの port 関数をまとめた型です。usecase が受け取り、`repo/` が実装します。                                                         | `apps/api/src/features/product-management/domain/ports.ts:13-18`                |
| repo                                        | port を Drizzle で実装する層です。例として `save` は upsert（`onConflictDoUpdate`）で実装します。                                    | `apps/api/src/features/product-management/repo/save.ts:8-14`                    |
| ProductNotFoundError                        | 商品が存在しないことを表すエラーです。API 側は例外を投げず戻り値で返します。`TaggedError("ProductNotFound")` で作ります。            | `apps/api/src/features/product-management/domain/ports.ts:4-6`                  |
| TaggedError                                 | `better-result` が提供するエラー基底クラスです。タグ付きのエラーを値として返すために使います。API と web の両方で使われています。    | `apps/api/src/features/product-management/domain/ports.ts:1`                    |
| isTaggedError                               | `better-result` の判定関数です。`useResultQuery` が、値として返されたエラーを throw に変換する際に使います。                         | `apps/web/src/lib/tanstack-query/use-result-query.ts:30-32`                     |
| useResultQuery                              | web の自作フックです。`queryFn` が値として返したエラーを、`useQuery` が求める throw 方式に変換します。                               | `apps/web/src/lib/tanstack-query/use-result-query.ts:16-36`                     |
| composition root（`repoOf`）                | リクエストごとに repo を組み立てる関数です。D1 から `createDb`、`createProductRepo` の順で作ります。                                 | `apps/api/src/features/product-management/route.ts:22`                          |
| Hono                                        | API の Web フレームワークです。`new Hono<{ Bindings: Env }>()` でアプリを組み立てます。                                              | `apps/api/src/index.ts:6`                                                       |
| Hono RPC / hc                               | API の型をクライアントへ渡す仕組みです。web は `hc<AppType>` で `apiClient` を作ります。                                             | `apps/web/src/lib/hono/client.ts:6`                                             |
| AppType                                     | API が公開する型です。`Bindings`（`Env`）を落とし、Workers 固有の型が web に漏れないようにしています。                               | `apps/api/src/index.ts:10`                                                      |
| `./app-type`                                | `@repo/api` の export 名です。`dist-types` の `.d.ts` を指し、web が型だけを import します。                                         | `apps/api/package.json:7-9`                                                     |
| Bindings / Env                              | Workers の環境バインディングの型です。route は `c.env.DB` で D1 を取り出します。                                                     | `apps/api/src/features/product-management/route.ts:22`                          |
| D1                                          | Cloudflare の SQLite 互換データベースです。`createDb` が `D1Database` を受け取ります。                                               | `apps/api/src/lib/db.ts:3`                                                      |
| Drizzle ORM                                 | D1 を操作する ORM です。`drizzle(d1)` で `Db` を作り、テーブルを `sqliteTable` で定義します。                                        | `apps/api/src/lib/db.ts:1-4`                                                    |
| drizzle-kit（マイグレーション）             | スキーマ（`features/*/repo/table.ts`）から SQL を生成するツールです。出力先は `drizzle/migrations` です。                            | `apps/api/drizzle.config.ts:3-7`                                                |
| Service Binding                             | web の Worker が `/api` 配下を API の Worker へ転送する仕組みです。コードでは `env.API.fetch` を使います。                           | `apps/web/worker/index.ts:7`                                                    |
| ASSETS                                      | web の Worker が `/api` 以外のリクエストに使う静的アセット配信です。`env.ASSETS.fetch` で返します。                                  | `apps/web/worker/index.ts:9`                                                    |
| MSW（Mock Service Worker）                  | 開発時に API をブラウザ内でモックするライブラリです。`dev-entry.ts` が `worker.start` で起動します。                                 | `apps/web/src/dev-entry.ts:3`                                                   |
| USE_MOCK                                    | 開発サーバーで MSW を使うかを切り替える環境変数です。`"false"` のときだけ `index.html` の差し替えをしません。                        | `apps/web/vite.config.ts:24`                                                    |
| queryKey（`productList` / `productDetail`） | TanStack Query のキャッシュキーです。mutation の成功時に invalidate や remove の対象になります。                                     | `apps/web/src/features/product-management/mutation/use-delete-product.ts:27-28` |

## 分からなかったこと

- `apps/web/wrangler.jsonc` に書かれた `API` / `ASSETS` バインディングの実設定は、今回読んでいません。そのため、`ASSETS` と Service Binding の宣言内容は確認していません。
- `apm`（Agent Package Manager）の略称の意味と運用は、今回読んだコードからは確認できていません。
- 「商品」以外の業務用語（在庫、注文など）は、今回読んだコードには出てきません。
