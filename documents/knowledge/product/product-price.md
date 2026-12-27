---
type: Business Rule
title: 商品の価格
description: 商品の価格は税込の日本円で、0 以上の整数とする。
tags: [product, price]
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-27T10:19:20Z" }
sources:
  - id: price-decision
    resource: リポジトリ所有者の決定 (2026-12-27)
    title: 価格の仕様についてのリポジトリ所有者の決定
    last_modified: "2026-12-27"
  - id: price-label
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/web/src/features/product-management/read-model/price-label.ts
    title: 価格の表示形式
  - id: register-form
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/web/src/features/product-management/form-model/product-register-form.ts
    title: 商品登録フォームの検証
  - id: edit-form
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/web/src/features/product-management/form-model/product-edit-form.ts
    title: 商品編集フォームの検証
  - id: api-schema
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/api/src/features/product-management/usecase/schema.ts
    title: 商品 API のリクエストとレスポンスのスキーマ
  - id: products-table
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/api/src/features/product-management/repo/table.ts
    title: products テーブルの定義
---

[商品](product.md)の価格は、税込の日本円で表す。画面にも税込価格を、日本円の通貨形式で表示する。[^price-decision][^price-label]

価格は 0 以上の整数とする。負の値と小数は認めない。[^price-decision]

# 実装との差

次の点は、実装がまだこのルールに合っていない。実装を直したら、この節から消す。

- 登録フォーム[^register-form]と編集フォーム[^edit-form]は、負の値を拒否するが、小数は拒否しない。
- API は、負の値も小数も拒否しない。[^api-schema] テーブルの列は整数型で定義しているが、[^products-table] API の検証では止まらない。

[^price-decision]: 価格の仕様についてのリポジトリ所有者の決定

[^price-label]: 価格の表示形式

[^register-form]: 商品登録フォームの検証

[^edit-form]: 商品編集フォームの検証

[^api-schema]: 商品 API のリクエストとレスポンスのスキーマ

[^products-table]: products テーブルの定義
