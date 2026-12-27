# ナレッジベースの書き方

このディレクトリは、[Open Knowledge Format (OKF) v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) のバンドルである。業務ドメインの用語、ルール、操作の定義を置く。読むときは [index.md](index.md) から始める。

## 置くもの、置かないもの

| 内容                                                | 置き場所                         |
| --------------------------------------------------- | -------------------------------- |
| 業務の用語、ルール、操作。未決の仕様                | `documents/knowledge/`           |
| コードの書き方、設計方針                            | `AGENTS.md` と `.agents/skills/` |
| 特定のコミット時点のコード解説（AI が生成したもの） | `documents/wiki/`                |

## 概念を追加・変更する

1. 業務領域ごとのディレクトリに、1概念1ファイルで置く。ファイル名は小文字の英語をハイフンでつなぐ。`index.md` と `log.md` は予約名なので、概念には使わない。
2. frontmatter を書く。`type` だけが必須である。既存の `type`（`Domain Entity`、`Business Rule`、`Business Process`）に合うものがあれば、それを使う。
3. 根拠を `sources` に書き、本文からは `[^id]` の脚注で参照する。このディレクトリの外にあるコードは、相対パスではなく GitHub の URL で指す。
4. 根拠の無いことは書かない。決まっていない点は「未決事項」に書き、`status: draft` にする。
5. 同じディレクトリの `index.md` に1行追加し、`log.md` に変更を書く。`log.md` は新しい日付を上にする。

エージェントで追加・変更するときは `/okf-generate`、内容について質問するときは `/okf-consume` を使う。

概念どうしは、`[商品](product.md)` のような相対リンクでつなぐ。

## 確認の記録

- `generated` には、内容を書いた人かツールと、意味が最後に変わった日時を書く。人は `human:<id>`、エージェントは `<ツール>/<モデル>` と書く。
- `verified` には、内容が正しいと確かめた人と日時を書く。確かめていない人の名前は書かない。
- 内容の意味を変えると、それより前の `verified` は無効として扱われる。変更後にもう一度確かめる。

```yaml
verified:
  - { by: "human:<id>", at: "2026-01-31T09:00:00Z" }
```

## 形式を検証する

リポジトリのルートで、次を実行する（`uv` が必要）。

```bash
uv run --no-project --with pyyaml python .claude/skills/okf-generate/scripts/validate.py documents/knowledge
```

この `README.md` は概念ではないため、警告 `W120` が出る。これは無視してよい。検証するのは形式だけで、内容が正しいかどうかは確かめない。
