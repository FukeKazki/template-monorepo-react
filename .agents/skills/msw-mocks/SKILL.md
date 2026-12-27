---
name: msw-mocks
description: apps/web のMSWモックの方針。features/*/msw/ のハンドラや例データを追加・変更するとき、テストやStoryでAPIレスポンスを差し替えるとき、APIの追加・変更に合わせてモックを直すときに、編集の前に読む。
---

# MSW モックの方針

パスは `apps/web/` からの相対で書く。実例は `src/features/product-management/msw/` にある。

開発サーバー、unitテスト、Storybook は、`src/lib/msw/handlers.ts` に登録した同じハンドラを使う。画面を実装する前にハンドラを用意すると、3箇所すべてで使える。

## 置き場所

| ファイル | 書くこと |
| --- | --- |
| `src/features/<name>/msw/examples.ts` | レスポンスの例データと、その型 |
| `src/features/<name>/msw/handlers.ts` | リクエストハンドラ |
| `src/lib/msw/handlers.ts` | 各 feature のハンドラの登録だけ |

## 例データ

- 変数名は `PRODUCT_EXAMPLES` のように UPPER_SNAKE_CASE にする。
- 型は `hono/client` の `InferResponseType` で API の型から引く。手で書き直さない。
- `readonly Readonly<ProductResponse>[]` のように読み取り専用にする。
- Story とテストも同じ例データを import する。

## ハンドラ

- 素の `msw` の `http` ヘルパーで書く。パスは `/api/products/:id` のように `/api` を含める。
- 成功だけでなく、存在しない ID への 404 も返す。ステータスと本文の形は `apps/api` の実装に合わせる。
- 状態を持たせない。登録・更新・削除は、リクエストと例データだけからレスポンスを作り、次の取得に反映しない。`pnpm dev` のモックで登録した商品が一覧に出ないのは、仕様どおりの動作である。

## レスポンスを差し替える

共有のハンドラに条件分岐を足さず、使う側で差し替える。

- Story では `beforeEach({ msw }) { msw.use(...) }` を使う。読み込み中は `await delay("infinite")` で作る。
- unitテストでは `server.use(...)` を使う。`src/test/setup.ts` がテストごとに元へ戻す。
- 登録・更新・削除の反映を確かめるテストだけ、そのテストファイルの中で状態を持つハンドラに差し替える。`src/test/product-management.spec.tsx` の `useStatefulServer` が実例である。
