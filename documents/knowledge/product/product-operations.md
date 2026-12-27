---
type: Business Process
title: 商品の登録・更新・削除
description: 商品を登録、更新、削除したときに起きることと、対象が無いときの扱い。
tags: [product]
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-27T10:20:00Z" }
sources:
  - id: domain-product
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/api/src/features/product-management/domain/product.ts
    title: 商品のドメインモデル
  - id: product-route
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/api/src/features/product-management/route.ts
    title: 商品 API のルート定義
  - id: product-remove
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/api/src/features/product-management/repo/remove.ts
    title: 商品の削除処理
  - id: product-detail-view
    resource: https://github.com/FukeKazki/template-monorepo-react/blob/main/apps/web/src/features/product-management/components/product-detail/presentation.tsx
    title: 商品詳細画面の表示
---

[商品](product.md)に対する、状態を変える操作は次の3つである。

- **登録**: 新しい商品 ID を割り当て、商品を1件増やす。[^domain-product]
- **更新**: 商品 ID を変えずに、商品名、価格、画像URLをまとめて置き換える。[^domain-product]
- **削除**: 商品のデータを消す。削除済みの印を付けて残す方式ではない。[^product-remove]

削除は取り消せない。画面では、削除の前に確認を求める。[^product-detail-view]

存在しない商品を更新または削除しようとすると、「商品が見つかりません」というエラー（404）になる。更新で商品が新しく作られることはない。[^product-route]

[^domain-product]: 商品のドメインモデル

[^product-route]: 商品 API のルート定義

[^product-remove]: 商品の削除処理

[^product-detail-view]: 商品詳細画面の表示
