# 2. 読む順番ガイド

最初の 1 週間は、全体像、API、Web、型の繋がり、変更の追跡の順に読みます。

### 1 日目: 全体像とビルドの流れをつかむ

1. [overview.md](overview.md): 2 つのアプリの関係と、型だけで繋がる設計を最初に押さえるためです。
2. `package.json:6-16`: ルートの `dev`・`build`・`typecheck`・`lint` などのコマンドが、ここにまとまっているためです。
3. `.github/workflows/ci.yml:21-31`: PR で通すべきチェックが、lint から build まで順に並んでいるためです。
4. `apps/api/src/index.ts:5-10`: web に公開する型 `AppType` を、ここで定義しているためです。

### 2 日目: API の層構造を読む

1. [repo_api.md](repo_api.md): route・usecase・domain・repo の依存方向を、先に図で見ておくためです。
2. `apps/api/src/features/product-management/route.ts:27-76`: 5 つのエンドポイントと、400 / 404 の返し方がここにあるためです。
3. `apps/api/src/features/product-management/domain/ports.ts:13-18`: repo が満たすべき操作が、型として定義されているためです。
4. `apps/api/src/features/product-management/usecase/update-product.ts:5-15`: 取得、変更、保存という usecase の典型的な流れが、短いコードで読めるためです。
5. `apps/api/src/features/product-management/repo/save.ts:5-15`: Drizzle による upsert の実装例だからです。

### 3 日目: Web の構成とデータ取得を読む

1. [repo_web.md](repo_web.md): 機能ディレクトリの役割分担を、先に把握するためです。
2. `apps/web/src/main.tsx:8-28`: `QueryClient` とルーターを組み立てる、アプリの入口だからです。
3. `apps/web/src/features/product-management/query/use-product-detail.ts:11-20`: API のステータスコードを、エラー型に変換する箇所だからです。
4. `apps/web/src/features/product-management/query/use-product-detail.ts:22-67`: クエリ結果を read-model に通して、画面向けの値に整える流れが分かるためです。
5. `apps/web/worker/index.ts:2-10`: 本番で `/api` を API Worker へ転送する処理が、ここにあるためです。

### 4 日目: 更新系と型の繋がりを読む

1. `apps/web/src/features/product-management/mutation/use-update-product.ts:10-12`: リクエストとレスポンスの型を、API の型から引いている箇所だからです。
2. `apps/web/src/features/product-management/mutation/use-update-product.ts:22-34`: 更新成功後に、どのキャッシュを無効化するかが分かるためです。
3. `apps/web/src/features/product-management/query/use-product-detail.ts:29`: 上のキャッシュ無効化で使うキーと、同じ `productDetail` の形で定義されているか確かめるためです。
4. `apps/api/src/features/product-management/route.ts:22`: `repoOf` で repo を組み立てる、依存の注入点だからです。

### 5 日目: 更新機能を端から端まで追う

1. [overview.md](overview.md): 1 日目の図を、API と Web の両方を読んだ目で見直すためです。
2. `apps/web/src/features/product-management/mutation/use-update-product.ts:14-20`: ブラウザから `PUT` を送り、200 以外を例外にする箇所だからです。
3. `apps/api/src/features/product-management/route.ts:49-64`: その `PUT` を受けて、検証と 404 の判定をする箇所だからです。
4. `apps/api/src/features/product-management/usecase/update-product.ts:10-14`: 未存在の判定と、保存を呼ぶ箇所を最後に確認するためです。

## 分からなかったこと

- `apps/web/wrangler.jsonc` と `apps/api/wrangler.jsonc` は読んでいません。Service Binding の設定値は、ここでは確認できていません。
- テストファイル、MSW のハンドラ、Storybook の設定は、このガイドでは読んでいません。読む順に入れるべきかは判断できていません。
- 各 wiki ページが何日目の理解に十分かは、ページの中身を行単位では確認していません。
