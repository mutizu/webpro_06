# 開発者向け仕様書：シャドバ戦績ノート

## 目次

- [概要](#概要)
- [ファイル構成](#ファイル構成)
- [データ構造](#データ構造)
- [ページ遷移](#ページ遷移)
- [URLとメソッドの一覧](#urlとメソッドの一覧)
- [URLごとの処理](#urlごとの処理)
- [授業で説明していない技術](#授業で説明していない技術)
- [分かっている問題と今後の課題](#分かっている問題と今後の課題)

## 概要

Shadowverse: Worlds Beyond の対戦履歴と，使っているデッキを管理するWebアプリである．
**対戦履歴**（`/matches`）と**デッキ**（`/decks`）の2種類のデータを扱い，どちらも一覧・詳細・追加・編集・削除ができる．

デッキの戦績と勝率はデータとして持たず，表示するたびに対戦履歴から数える．
勝ち数を手で入力する方法では，対戦の記録と勝ち数が食い違うことがあるためである．

- 使用している技術：Node.js，Express，EJS
- データは `report.js` の変数（配列）に記録する．サーバを止めると，初期データに戻る．
- インストールと起動の方法は，[管理者向け仕様書](admin.md)を参照すること．

## ファイル構成

ファイル | 役割
-|-
report.js | サーバ本体．「1. シャドバ デッキ管理」と「2. 対戦履歴」の部分がこのアプリの処理
views/matches.ejs | 対戦履歴の一覧
views/matches_new.ejs | 対戦の追加フォーム
views/matches_detail.ejs | 対戦の詳細
views/matches_edit.ejs | 対戦の編集フォーム
views/decks.ejs | デッキの一覧
views/decks_detail.ejs | デッキの詳細
views/decks_edit.ejs | デッキの編集フォーム
views/pie.ejs | 勝率の円グラフ（部品．ほかのテンプレートから読み込む）
public/decks_new.html | デッキの追加フォーム（静的なHTML）
public/style.css | 3つのアプリ共通のCSS
views/index.ejs | 3つのアプリを選ぶトップページ
views/nav.ejs | 全ページの上に付けるメニュー（3つのアプリ共通）

## データ構造

### デッキ（配列 `decks`）

1つの要素が1つのデッキを表す．

項目名 | 型 | 説明 | 例
-|-|-|-
id | 数値 | デッキを区別する番号．追加するときに自動で決まる | 1
name | 文字列 | デッキ名 | 海賊ロイヤル
class | 文字列 | クラス．`deck_classes` のどれか | ロイヤル
memo | 文字列 | メモ | 金貨の管理と旗のカウントを良く見ないと事故る．

### 対戦（配列 `matches`）

1つの要素が1試合を表す．

項目名 | 型 | 説明 | 例
-|-|-|-
id | 数値 | 対戦を区別する番号．追加するときに自動で決まる | 1
date | 文字列 | 対戦した日（YYYY-MM-DD） | 2026-12-12
deck_id | 数値 | 使ったデッキの id | 1
mode | 文字列 | 対戦形式．`match_modes` のどれか | ランクマッチ
opponent | 文字列 | 相手のクラス．`deck_classes` のどれか | ナイトメア
opponent_type | 文字列 | 相手のデッキの種類 | 証拠ナイトメア
turn | 文字列 | 先攻か後攻か．`match_turns` のどれか | 先攻
result | 文字列 | 勝敗．`match_results` のどれか | 勝ち
turns | 数値 | 決着したターン数 | 8
memo | 文字列 | メモ | 理論値先に削りきった

### 2つのデータの関係

```mermaid
erDiagram
    decks ||--o{ matches : "decks.id = matches.deck_id"
    decks {
        number id
        string name
        string class
        string memo
    }
    matches {
        number id
        string date
        number deck_id
        string mode
        string opponent
        string opponent_type
        string turn
        string result
        number turns
        string memo
    }
```

対戦にはデッキ名ではなくデッキの id を記録する．デッキ名を変更しても，過去の対戦に新しい名前が表示される．
デッキを削除しても対戦は消さない．その対戦のデッキ名は「（削除されたデッキ）」と表示する．

### 選択肢（配列）

変数名 | 内容
-|-
deck_classes | エルフ，ロイヤル，ウィッチ，ドラゴン，ナイトメア，ビショップ，ネメシス
match_modes | ランクマッチ，ルームマッチ
match_turns | 先攻，後攻
match_results | 勝ち，負け

`public/decks_new.html` は静的なHTMLで `deck_classes` を使えないため，クラスを直接書いている．クラスを増やすときは両方を直す必要がある．

### idの決め方

追加するデータの id は，配列の最後のデータの id に1を足した値にする．配列が空のときは1にする．
「配列の長さ+1」にすると，途中のデータを削除したあとに追加したとき，id が重複するためである．

### URLの番号

URLの `:number` に入るのは，id ではなく**配列の番号**（0から始まる）である．例えば `/decks/0` は配列の先頭のデータを表す．
そのため，データを削除すると，それより後ろのデータの番号は1つずつ前にずれる．

対戦履歴の一覧は日付順に並べ替えて表示するので，画面の順番と配列の番号が一致しない．そこで，並べ替える前に配列の番号を `number` として一緒に持たせ，リンクに使っている．

### 処理の中で使う関数

関数 | 内容
-|-
rate( win, total ) | 勝率を `60%` のような文字列で返す．小数点以下は切り捨てる．試合数が0のときは `-` を返す
deckRecord( deck_id ) | `matches` から，そのデッキを使った**ランクマッチ**の勝ち数（win）と試合数（total）を数えて返す
deckName( id ) | id からデッキ名を探して返す．見つからないときは「（削除されたデッキ）」を返す
today() | 今日の日付を `2026-12-23` の形の文字列で返す

## ページ遷移

### ページ遷移図：対戦履歴

```mermaid
stateDiagram-v2
    state "GET /" as top
    state "GET /matches<br>一覧" as list
    state "GET /matches/create<br>追加フォーム" as create
    state "POST /matches<br>追加の処理" as post
    state "GET /matches/#58;number<br>詳細" as detail
    state "GET /matches/edit/#58;number<br>編集フォーム" as edit
    state "POST /matches/update/#58;number<br>更新の処理" as update
    state "GET /matches/delete/#58;number<br>削除の処理" as del
    [*] --> top
    top --> list : シャドバ戦績ノート
    list --> create : ＋ 対戦を記録する
    create --> post : 記録する
    post --> list : リダイレクト
    list --> detail : 日付
    detail --> edit : 編集
    edit --> update : 更新する
    update --> detail : リダイレクト
    detail --> del : 削除
    del --> list : リダイレクト
```

### ページ遷移図：デッキ

```mermaid
stateDiagram-v2
    state "GET /decks<br>一覧" as list
    state "GET /decks/create" as create
    state "/public/decks_new.html<br>追加フォーム" as form
    state "POST /decks<br>追加の処理" as post
    state "GET /decks/#58;number<br>詳細" as detail
    state "GET /decks/edit/#58;number<br>編集フォーム" as edit
    state "POST /decks/update/#58;number<br>更新の処理" as update
    state "GET /decks/delete/#58;number<br>削除の処理" as del
    state "GET /matches?deck=id<br>そのデッキの対戦履歴" as matches
    [*] --> list : メニューのデッキ管理
    list --> create : ＋ デッキを追加する
    create --> form : リダイレクト
    form --> post : 登録
    post --> list : リダイレクト
    list --> detail : デッキ名
    detail --> matches : このデッキの対戦履歴を見る
    detail --> edit : 編集
    edit --> update : 更新
    update --> detail : リダイレクト
    detail --> del : 削除
    del --> list : リダイレクト
```

図では，次のリンクを省略している．

- 全ページのメニュー：対戦履歴（`/matches`），デッキ管理（`/decks`），アプリ一覧（`/`）
- 詳細と追加フォームの「一覧に戻る」，編集フォームの「詳細に戻る」「一覧に戻る」のリンク

### 追加・編集・削除のあとに表示するページ

操作 | 次に表示するページ | 理由
-|-|-
追加 | 一覧 | 追加したデータが一覧に増えたことを確認できるため
編集 | 編集したデータの詳細 | 変更した内容をすぐに確認できるため
削除 | 一覧 | 削除したデータは詳細を表示できないため

どれもリダイレクト（`res.redirect`）で移動する．処理のURLのまま画面を表示すると，再読み込みしたときに同じ処理がもう一度実行されてしまうためである．

## URLとメソッドの一覧

### 対戦履歴

機能 | メソッド | URL | 結果
-|-|-|-
一覧 | GET | /matches | matches.ejs を表示する
一覧（デッキで絞り込み） | GET | /matches?deck=デッキのid | matches.ejs を表示する
追加フォーム | GET | /matches/create | matches_new.ejs を表示する
追加 | POST | /matches | `/matches` へリダイレクトする
詳細 | GET | /matches/:number | matches_detail.ejs を表示する
編集フォーム | GET | /matches/edit/:number | matches_edit.ejs を表示する
更新 | POST | /matches/update/:number | `/matches/:number` へリダイレクトする
削除 | GET | /matches/delete/:number | `/matches` へリダイレクトする

### デッキ

機能 | メソッド | URL | 結果
-|-|-|-
一覧 | GET | /decks | decks.ejs を表示する
追加フォーム | GET | /decks/create | `/public/decks_new.html` へリダイレクトする
追加 | POST | /decks | `/decks` へリダイレクトする
詳細 | GET | /decks/:number | decks_detail.ejs を表示する
編集フォーム | GET | /decks/edit/:number | decks_edit.ejs を表示する
更新 | POST | /decks/update/:number | `/decks/:number` へリダイレクトする
削除 | GET | /decks/delete/:number | `/decks` へリダイレクトする

`/decks/create` の処理は `/decks/:number` より**先に**書く．逆にすると，`create` が番号として扱われてしまう． `/matches/create` も同じである．

追加フォームの作り方は，対戦とデッキで異なる．デッキの追加フォームは内容が変わらないので静的なHTMLにした．対戦の追加フォームは，登録されているデッキを選択肢に並べる必要があるので，テンプレートにした．

## URLごとの処理

`:number` のデータがないときは，対戦では「その対戦は登録されていません」，デッキでは「そのデッキは登録されていません」と表示して処理を終える．

### GET /（トップページ）

- 受け取る値：なし
- 処理：`index.ejs` を表示する．3つのアプリへのリンクが並ぶ．このページは3つのアプリで共通である．

### GET /matches（対戦の一覧）

- 受け取る値（`req.query`）：deck（デッキの id．省略できる）
- 処理
  1. `matches` を順番に調べる．deck が指定されているときは，`deck_id` が違う対戦を飛ばす．
  1. 残った対戦に，配列の番号とデッキ名を付けて `rows` に入れる．同時に勝ち数を数える．
  1. `rows` を日付の新しい順に並べ替える．同じ日付のときは id の大きい順にする．
- 表示する内容：勝率の円グラフ，試合数，戦績，対戦の表．勝率にはルームマッチも含む．絞り込んでいるときは「すべて表示する」のリンクも表示する．

### GET /matches/create（対戦の追加フォーム）

- 受け取る値：なし
- 処理：`decks` と選択肢の配列，今日の日付を matches_new.ejs に渡す．
- 表示する内容：対戦の入力欄．日付には今日の日付を入れておく．相手のデッキタイプとメモ以外は入力必須にする．

### POST /matches（対戦の追加）

- 受け取る値（`req.body`）：date，deck_id，mode，opponent，opponent_type，turn，result，turns，memo
- 処理：id を決めて，`matches` の最後に追加する．フォームの値は文字列で届くので，deck_id と turns は `Number()` で数値にする．
- 処理のあと：`/matches` へリダイレクトする．

### GET /matches/:number（対戦の詳細）

- 受け取る値（`req.params`）：number
- 処理：`matches[number]` と，`deckName()` で調べたデッキ名を matches_detail.ejs に渡す．
- 表示する内容：対戦の全項目，編集・削除のボタン，一覧に戻るリンク

### GET /matches/edit/:number（対戦の編集フォーム）

- 受け取る値（`req.params`）：number
- 処理：`matches[number]` と，`decks`，選択肢の配列を matches_edit.ejs に渡す．
- 表示する内容：今の値が入った入力欄．ラジオボタンは，今の値と同じものに `checked` を付ける．使ったデッキが削除されているときは，どのデッキも選ばれていない状態になる．

### POST /matches/update/:number（対戦の更新）

- 受け取る値：number（`req.params`），追加と同じ9項目（`req.body`）
- 処理：`matches[number]` の各項目を書き換える．id は変えない．deck_id と turns は `Number()` で数値にする．
- 処理のあと：`/matches/:number` へリダイレクトする．

### GET /matches/delete/:number（対戦の削除）

- 受け取る値（`req.params`）：number
- 処理：`matches.splice( number, 1 )` で配列から取り除く．
- 処理のあと：`/matches` へリダイレクトする．

### GET /decks（デッキの一覧）

- 受け取る値：なし
- 処理：デッキごとに `deckRecord()` で戦績を数え，`decks` と一緒に decks.ejs に渡す．
- 表示する内容：ID，デッキ名，クラス，ランクマッチの戦績と勝率（小さい円グラフ付き）の表

### GET /decks/create（デッキの追加フォーム）

- 受け取る値：なし
- 処理：`/public/decks_new.html` へリダイレクトする．
- 表示する内容：デッキ名，クラス，メモの入力欄．デッキ名とクラスは入力必須にする．

### POST /decks（デッキの追加）

- 受け取る値（`req.body`）：name，class，memo
- 処理：id を決めて，`decks` の最後に追加する．
- 処理のあと：`/decks` へリダイレクトする．

### GET /decks/:number（デッキの詳細）

- 受け取る値（`req.params`）：number
- 処理：`decks[number]` と，`deckRecord()` で数えた戦績を decks_detail.ejs に渡す．
- 表示する内容：デッキの全項目，ランクマッチの戦績と勝率の円グラフ，編集・削除のボタン，そのデッキの対戦履歴（`/matches?deck=id`）へのリンク

### GET /decks/edit/:number（デッキの編集フォーム）

- 受け取る値（`req.params`）：number
- 処理：`decks[number]` と `deck_classes` を decks_edit.ejs に渡す．
- 表示する内容：今の値が入った入力欄

### POST /decks/update/:number（デッキの更新）

- 受け取る値：number（`req.params`），name，class，memo（`req.body`）
- 処理：`decks[number]` の各項目を書き換える．id は変えない．
- 処理のあと：`/decks/:number` へリダイレクトする．

### GET /decks/delete/:number（デッキの削除）

- 受け取る値（`req.params`）：number
- 処理：`decks.splice( number, 1 )` で配列から取り除く．そのデッキの対戦は残す．
- 処理のあと：`/decks` へリダイレクトする．

## 授業で説明していない技術

授業の資料で説明されていなかった技術と，それを使った理由を示す．

技術 | 概要 | 採用理由
-|-|-
EJSの中の if文 | `<% if( … ) { %>` と `<% } %>` で囲んだ部分を，条件に合うときだけ表示する | 編集フォームで今の値のラジオボタンに `checked` を付けるため．デッキで絞り込んだときだけ「すべて表示する」を出すのにも使った
EJSの include | `<%- include('nav') %>` で，別のテンプレートファイルの内容をその場所に埋め込む．`<%=` と違い，HTMLのタグをそのまま出力する | メニューと円グラフを1つのファイルにまとめ，複数のページで使うため．同じHTMLを各ページに書くと，変更するときに直し忘れが起きる
EJSの `locals` | `locals.site` のように書くと，値が渡されていないときもエラーにならず，`undefined` になる | メニュー（nav.ejs）でどのアプリのページかを表す site と，円グラフの大きさ（size）を，指定しないときは標準の表示にするため
EJSのコメント | `<%# … %>` の中は表示されず，ブラウザにも送られない | テンプレートの中に説明を残すため．HTMLのコメントと違い，利用者には見えない
CSS | HTMLの見た目（色，余白，並べ方など）を指定する．`public/style.css` に書き，`<link rel="stylesheet">` で読み込む | 表やボタンを見やすくするため．1つのファイルにまとめ，3つのアプリで同じ見た目にした
CSSの flex | 要素を横に並べ，幅が足りないときは折り返す | 円グラフと集計のカードを横に並べ，狭い画面では折り返すため
CSSの変数 | `--accent: #2f5bd3;` のように名前を付けた値を，`var(--accent)` で使う | 同じ色を何か所も書かずに済み，色の変更が1か所で終わるため
`data-` 属性と CSSの属性セレクタ | HTMLに `data-class="エルフ"` のような独自の属性を付け，CSSの `.cls[data-class="エルフ"]` で，その値の要素だけに見た目を指定する | クラスごとの色と勝ち負けの色を，if文を書かずに変えるため
`<meta name="viewport">` | ページの幅を，スマートフォンなどの画面の幅に合わせる | スマートフォンで開いたときに，文字が小さくなりすぎないようにするため
CSSの conic-gradient | 円の中心の周りに色を塗り分ける．勝率を変数 `--p` で渡し，`calc()` で割合に直して，その分だけ緑，残りを赤にする | 勝率を円グラフで見せるため．グラフ用のライブラリや画像を使わず，CSSだけで描ける
CSSの `::before` | HTMLに書かずに，要素の中へ飾りを追加する | 円グラフの真ん中に白い円を重ねてドーナツ型にし，勝率の数字を読みやすくするため
Expressの `app.locals` | ここに入れた関数や値は，`res.render` で渡さなくても，すべてのテンプレートで使える | 勝率を計算する `rate()` を複数のテンプレートから使うため
配列の `sort()` と比較関数 | 2つの要素を比べる関数を渡して，配列を並べ替える．関数が負の数を返すと1つ目が前，正の数を返すと2つ目が前になる | 対戦を日付の新しい順に並べるため
三項演算子 | `条件 ? a : b` と書き，条件が正しければ a，違えば b の値になる | 並べ替えの比較関数を短く書くため
for文の `continue` | 繰り返しの残りの処理を飛ばして，次の繰り返しに進む | 絞り込みやランクマッチの集計で，対象でない対戦を飛ばすため
`Date` と `padStart()` | `new Date()` で今の日時を取得する．`padStart( 2, '0' )` は文字列が2文字になるように前に0を付ける | 追加フォームの日付に，今日の日付（YYYY-MM-DD）を入れておくため

## 分かっている問題と今後の課題

問題 | 原因 | 直し方の案
-|-|-
新しいデッキに，削除したデッキの戦績が付くことがある | 最後のデッキを削除して追加すると，同じ id がもう一度使われ，古い対戦の deck_id と一致する | 次に使う id を変数で持ち，削除しても戻さない
古い画面から編集・削除すると，別のデータが対象になることがある | URLに id ではなく配列の番号を使っている | URLに id を使い，id でデータを探す
削除の確認がない．また，削除をGETで行っている | 授業の京葉線のアプリに合わせた | 確認ページを挟み，削除の処理をPOSTにする
サーバ側で入力値を調べていない | ブラウザの `required` だけに頼っている | 追加・更新の処理で，空の値や選択肢にない値を断る
デッキが0個のとき，デッキを選ばずに対戦を登録できる | 選択肢がないと `required` が働かない | デッキが0個のときは，デッキの追加フォームへ案内する
サーバを止めるとデータが消える | 変数に記録している | ファイルやデータベースに保存する
