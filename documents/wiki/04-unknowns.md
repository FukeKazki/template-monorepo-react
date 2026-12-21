# 4. 分からなかったこと（質問リスト）

各ページがコードから根拠を得られなかった事柄 22 件を、重複をまとめて 17 件に絞りました（Haiku による整理）。既存メンバーへの質問に使ってください。

| 優先度 | 質問                                                                                                                                            | 出典のページ                                                                                                                         |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 高     | 認証・認可はどこで行われていますか。API のミドルウェアはどこに登録されていますか。                                                              | [01-overview-supplement.md](01-overview-supplement.md)                                                                               |
| 高     | 本番の Cloudflare アカウントと D1 データベースの実体、デプロイ先の設定値はどこで管理されていますか。                                            | [overview.md](overview.md)、[repo_api.md](repo_api.md)、[01-overview-supplement.md](01-overview-supplement.md)                       |
| 高     | 本番 D1 へのマイグレーションはどこまで適用されていますか。`drizzle/seed.sql` と `drizzle/migrations/` の中身はどうなっていますか。              | [repo_api.md](repo_api.md)、[01-overview-supplement.md](01-overview-supplement.md)                                                   |
| 高     | 各環境変数の実際の設定値はどこで管理されていて、ローカルで動かすには何を用意すればよいですか。                                                  | [01-overview-supplement.md](01-overview-supplement.md)                                                                               |
| 高     | `apps/api` と `apps/web` の `wrangler.jsonc` の具体的な設定値（`database_id`、`API` と `ASSETS` のバインディング、Service Binding）は何ですか。 | [repo_api.md](repo_api.md)、[repo_web.md](repo_web.md)、[02-reading-guide.md](02-reading-guide.md)、[03-glossary.md](03-glossary.md) |
| 高     | `apm.lock.yaml` の全内容（`deployed_file_hashes` 以降）はどうなっていますか。                                                                   | [overview.md](overview.md)、[repo_api.md](repo_api.md)                                                                               |
| 中     | `apm`（Agent Package Manager）の略称の意味と運用方針、`apm.yml` の運用方法、`.claude/skills` の利用方法はどうなっていますか。                   | [overview.md](overview.md)、[repo_api.md](repo_api.md)、[03-glossary.md](03-glossary.md)                                             |
| 中     | `.mcp.json` はどのような場面で使われますか。                                                                                                    | [overview.md](overview.md)                                                                                                           |
| 中     | `apm.yml` の `includes: auto` と `apm.lock.yaml` の解決挙動の仕様はどうなっていますか。                                                         | [repo_web.md](repo_web.md)                                                                                                           |
| 中     | `useProductList` が `useResultQuery` ではなく `useQuery` を使っているのは、どのような設計上の理由からですか。                                   | [repo_web.md](repo_web.md)                                                                                                           |
| 中     | `ProductDetailRecord` と API レスポンスの対応は、何によって保証されていますか。                                                                 | [repo_web.md](repo_web.md)                                                                                                           |
| 中     | 商品以外の業務用語（在庫、注文など）は、どこで定義されていますか。                                                                              | [03-glossary.md](03-glossary.md)                                                                                                     |
| 中     | `getProduct`、`updateProduct`、`deleteProduct` の usecase と `findById`、`findAll` の内部の流れはどうなっていますか。                           | [01-overview-supplement.md](01-overview-supplement.md)                                                                               |
| 中     | テストの構成（MSW のハンドラ、`src/test/setup.ts`、テストファイル、Storybook の設定）はどうなっていますか。                                     | [repo_web.md](repo_web.md)、[01-overview-supplement.md](01-overview-supplement.md)、[02-reading-guide.md](02-reading-guide.md)       |
| 低     | `hono@^5.0.3` や `typescript 7.1.2` などのバージョン選定の理由は何ですか。                                                                      | [repo_api.md](repo_api.md)                                                                                                           |
| 低     | `src/index.css` の中身はどうなっていますか。                                                                                                    | [repo_web.md](repo_web.md)                                                                                                           |
| 低     | wiki はどの順で読めばよく、各ページが何日目の理解に十分かはどう考えればよいですか。                                                             | [02-reading-guide.md](02-reading-guide.md)                                                                                           |

## レビューで確認できたこと

上の質問のうち、リポジトリの中で答えが分かったものです（生成後のレビューで追記）。

- 環境変数: `apps/web/.env.example` を `.env.local` にコピーして使います。`USE_MOCK=false` で MSW を止めて実 API に繋ぎ、`VITE_API_PROXY_TARGET` で転送先を変えます（`apps/web/.env.example:1-7`）。
- `wrangler.jsonc` の設定値: D1 は `binding: "DB"`・`database_name: "template-monorepo-db"`・`migrations_dir: "drizzle/migrations"`（`apps/api/wrangler.jsonc:10-17`）。web は `ASSETS`（`./dist`、SPA フォールバック、`run_worker_first: ["/api/*"]`）と Service Binding `API` → `template-monorepo-api` を持ちます（`apps/web/wrangler.jsonc:6-14`）。
- マイグレーションとシード: `apps/api/drizzle/migrations/` に `0000_lying_slyde.sql` がコミットされています。`apps/api/drizzle/seed.sql` は商品 3 件を `INSERT OR IGNORE` で入れるローカル専用のデータです（`apps/api/drizzle/seed.sql:1-4`）。適用手順はリポジトリ直下の `CLAUDE.md` の「実APIに繋いで動かす」「デプロイ」にあります。
