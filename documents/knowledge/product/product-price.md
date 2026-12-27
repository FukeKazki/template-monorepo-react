---
type: Business Rule
title: 商品の価格
description: 商品の価格は税込の日本円で、0 以上の整数とする。
tags: [product, price]
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-27T10:23:57Z" }
sources:
  - id: price-decision
    resource: リポジトリ所有者の決定 (2026-12-27)
    title: 価格の仕様についてのリポジトリ所有者の決定
    last_modified: "2026-12-27"
  - id: price-label
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/web/src/features/product-management/read-model/price-label.ts
    title: 価格の表示形式
  - id: form-price
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/web/src/features/product-management/form-model/product-price.ts
    title: フォームの価格の検証
  - id: domain-product
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/api/src/features/product-management/domain/product.ts
    title: 商品のドメインモデル
---

[商品](product.md)の価格は、税込の日本円で表す。[^price-decision] 画面には、日本円の通貨形式に「（税込）」を付けて表示する。[^price-label]

価格は 0 以上の整数とする。負の値と小数は認めない。[^price-decision] 登録・編集フォーム[^form-price]と API[^domain-product] の両方が、このルールに合わない価格を拒否する。

[^price-decision]: 価格の仕様についてのリポジトリ所有者の決定

[^price-label]: 価格の表示形式

[^form-price]: フォームの価格の検証

[^domain-product]: 商品のドメインモデル
