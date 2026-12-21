# template-monorepo-react 概要

## 目的

`template-monorepo-react` は、pnpm workspaces による React + Cloudflare Workers のモノレポ・テンプレートです。ワークスペースは `pnpm-workspace.yaml` で `apps/*` が対象で、次の2つがあります。

- `apps/api` — Cloudflare Workers 上の Hono API サーバー（D1 + Drizzle ORM）。詳細は [repo_api.md](repo_api.md)。
- `apps/web` — React SPA（Vite / TanStack Router / TanStack Query）と、本番用の薄い Worker。詳細は [repo_web.md](repo_web.md)。

サンプル機能として「商品管理（product-management）」の CRUD が両側に実装されています。

## アーキテクチャ

両アプリはランタイムコードを共有せず、`apps/api` が export する Hono RPC の型 `AppType`（`apps/api/src/index.ts:10`） だけで繋がります（`apps/api/package.json` の `exports["./app-type"]` → `dist-types/`）。

```mermaid
flowchart LR
  Browser["ブラウザ"] --> WebWorker["apps/web Worker (worker/index.ts)"]
  WebWorker -- "静的アセット" --> Assets["ASSETS (dist)"]
  WebWorker -- "/api/* を剥がして転送 (Service Binding)" --> ApiWorker["apps/api Worker (Hono)"]
  ApiWorker --> D1[("D1 (Drizzle)")]
  ApiWorker -. "AppType (型のみ)" .-> WebSpa["apps/web SPA (hc クライアント)"]
```

型の流れは `apps/api` 実装 → `dist-types/*.d.ts` → `apps/web` の一方向で、契約ファイルやコード生成物はありません。

## サブモジュール

| ページ                     | 内容                                                                                         |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| [repo_api.md](repo_api.md) | Hono ルート、usecase / domain / repo の層構造、D1 スキーマと Drizzle 設定                    |
| [repo_web.md](repo_web.md) | 機能ディレクトリ構成、query / mutation、read-model、MSW モック、UI プリミティブ、本番 Worker |

## ビルド・CI・設定

| ファイル                                  | 役割                                                                                                                                                                                                                                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`                            | ルートのスクリプト。`dev`（`package.json:7`） / `dev:api` / `build`（`package.json:9`） / `deploy`（`package.json:10`）（api → web の順）/ `typecheck`（`package.json:11`） / `test`（`package.json:12`） / `lint`（`package.json:13`）（oxlint）/ `format`（`package.json:14`）（oxfmt） |
| `.github/workflows/ci.yml`                | push(main)・PR で `pnpm install --frozen-lockfile` → `lint`（`package.json:13`） → `format:check` → `typecheck`（`package.json:11`） → `pnpm -r run test:unit` → `build`（`package.json:9`）（Node 24）                                                                                   |
| `tsconfig.base.json`                      | 共通の厳格な TypeScript 設定（`strict`、`noUncheckedIndexedAccess` など）                                                                                                                                                                                                                 |
| `.oxlintrc.json` / `.oxfmtrc.json`        | lint（`react`, `react-perf`、`correctness` を error）とフォーマットの設定                                                                                                                                                                                                                 |
| `.mise.toml`                              | `node = "24"`                                                                                                                                                                                                                                                                             |
| `apps/web/vite.config.ts`                 | Vite と Vitest の統合設定（`unit` / `storybook` プロジェクト（`apps/web/vite.config.ts:46-65`）、開発時 `/api` proxy、`dev-entry` プラグイン）                                                                                                                                            |
| `apps/api/vitest.config.ts`               | api の unit テスト設定（node 環境）                                                                                                                                                                                                                                                       |
| `apm.yml` / `apm.lock.yaml` / `.mcp.json` | AI エージェント向けスキル（react-best-practices）と Playwright MCP の設定                                                                                                                                                                                                                 |

`apps/web` の `build`（`apps/web/package.json:10`） / `typecheck`（`apps/web/package.json:13`） は事前に `codegen`（`apps/web/package.json:9`。`tsr generate`、`@repo/api` の `build:types`、`wrangler types`）を実行します。`apps/api` の `typecheck` は `build:types` そのものです（`apps/api/package.json:17`）。

## 分からなかったこと

- `apm.lock.yaml` は出力が途中で切れており、全体の内容は確認できていない。
- `apm`（Agent Package Manager）の運用方針や、`.mcp.json` の利用場面の詳細。
- 本番の Cloudflare アカウント・D1 の実体や、デプロイ先環境の設定値。
