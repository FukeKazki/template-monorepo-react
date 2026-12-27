---
name: component-structure
description: apps/web のコンポーネントの分割方針。features/*/components/ のコンポーネントを追加・変更・分割するとき、読み込み中やエラーの表示を足すとき、そのStoryを書くときに、編集の前に読む。
---

# コンポーネントの分割方針

パスは `apps/web/src/features/<name>/` からの相対で書く。実例は `product-management/components/` にある。

1コンポーネントを1ディレクトリにし、container と presentation に分ける。container はどの状態を表示するかを決め、presentation は props を描画する。

| ファイル | 役割 | 置く条件 |
| --- | --- | --- |
| `index.tsx` | container | 必ず |
| `presentation.tsx` | 取得できたとき、またはフォームの表示 | 必ず |
| `loading.tsx` | 読み込み中の表示 | 取得があるとき |
| `error.tsx` | 取得の失敗の表示 | 取得があるとき |
| `index.stories.tsx` | Story | 必ず |

## container

- `query/` と `mutation/` のフック、`useForm`、画面遷移は container で呼ぶ。
- 取得があるときは、読み込み中、取得済みのデータの有無、エラーの順に判定する。再取得だけが失敗したときは、取得済みのデータを表示し続ける。
- 例外は、対象が見つからないエラーである。詳細のように、取得済みのデータがあっても表示を続けるべきでない画面では、先に判定する（`product-detail/index.tsx`）。
- 編集フォームは、取得が終わってから描画する内側のコンポーネントに分け、そこで `useForm` を呼ぶ（`product-edit-form/index.tsx`）。

## presentation・loading・error

- props だけで描画する。`query/` と `mutation/` のフック、`useForm`、`useNavigate` を使わない。`Link` は使ってよい。
- エラーの種類は `instanceof` で見分け、文言は `error.message` を表示する。文言を直書きしない。
- 再試行ボタンは、再試行で直る可能性があるエラーにだけ出す。見つからない、形が不正、というエラーには出さない。

## import してよいもの

- フックは `query/` と `mutation/` から、型は `read-model/` と `form-model/` から、エラーは `error/` から使う。
- `dto/` から使えるのは `dto/product-id` のような ID だけである。
- `@tanstack/react-query`、`repo/`、ID 以外の `dto/` を import すると、`.oxlintrc.json` の `no-restricted-imports` がエラーにする。lint を無効にせず、`query/` か `mutation/` にフックを足す。

## Story

書き方は `/write-stories` に従う。どの Story を書くかは、次の方針を優先する。

- `index.tsx` に対して書く。`presentation.tsx`、`loading.tsx`、`error.tsx` 単体の Story は書かない。
- 状態は MSW のレスポンスで作る（`/msw-mocks`）。
- カタログで見て意味のある、固有の見た目ごとに1つ書く。例は `Default`、`Loading`、`Empty`、`NotFound`、`InvalidData`、`FetchError`、`ValidationError`、`SubmitError`、開いたダイアログである。
- `play` は、その見た目を作る操作と、表示されたことの確認に使う。
- 操作の結果が他の Story と同じ見た目になるもの（再試行、削除の完了、再取得時の入力保持など）は Story にしない。`apps/web/src/test/` のテストで確かめる。CI は Story のテストを実行しない。
