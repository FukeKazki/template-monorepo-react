---
type: Domain Entity
title: 商品
description: 商品名、価格、画像を持ち、商品 ID で識別される業務エンティティ。
tags: [product]
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-27T10:20:00Z" }
sources:
  - id: domain-product
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/api/src/features/product-management/domain/product.ts
    title: 商品のドメインモデル
  - id: api-schema
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/api/src/features/product-management/usecase/schema.ts
    title: 商品 API のリクエストとレスポンスのスキーマ
---

商品（英語名は Product）は、このリポジトリが扱う唯一の業務エンティティである。1件の商品は商品 ID で識別する。名前や価格を変えても、商品 ID は変わらない。[^domain-product]

# Schema

| 項目    | コード上の名前 | 必須 | 制約                                  |
| ------- | -------------- | ---- | ------------------------------------- |
| 商品 ID | `id`           | 必須 | 登録時にシステムが UUID を割り当てる  |
| 商品名  | `name`         | 必須 | 空文字は不可                          |
| 価格    | `price`        | 必須 | [商品の価格](product-price.md) を参照 |
| 画像URL | `imageUrl`     | 必須 | 空文字は不可。URL の形式であること    |

商品名と画像URLの制約は、API がリクエストを受け取るときに検証する。[^api-schema]

[^domain-product]: 商品のドメインモデル

[^api-schema]: 商品 API のリクエストとレスポンスのスキーマ
