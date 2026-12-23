# 開発者向け仕様書：ゲームとレビュー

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

遊んでいるゲームと，その評価・感想を記録するWebアプリである．一覧・詳細・追加・編集・削除ができる．
評価は1〜5の数値で持ち，画面には「★★★☆☆」の形で表示する．

- 使用している技術：Node.js，Express，EJS
- データは `report.js` の変数（配列）に記録する．サーバを止めると，初期データに戻る．
- インストールと起動の方法は，[管理者向け仕様書](admin.md)を参照すること．

## ファイル構成

ファイル | 役割
-|-
report.js | サーバ本体．「4. プレイ中のゲームとレビュー」の部分がこのアプリの処理
views/games_list.ejs | 一覧
views/games_new.ejs | 追加フォーム
views/games_detail.ejs | 詳細
views/games_edit.ejs | 編集フォーム
public/style.css | 3つのアプリ共通のCSS
views/index.ejs | 3つのアプリを選ぶトップページ
views/nav.ejs | 全ページの上に付けるメニュー（3つのアプリ共通）

一覧のファイル名が `games.ejs` ではないのは，授業で作った `app5.js` 用の `views/games.ejs` がすでにあるためである．

## データ構造

### ゲーム（配列 `games`）

1つの要素が1つのゲームを表す．

項目名 | 型 | 説明 | 例
-|-|-|-
id | 数値 | ゲームを区別する番号．追加するときに自動で決まる | 2
title | 文字列 | タイトル | Hollow Knight
genre | 文字列 | ジャンル | メトロイドヴァニア
platform | 文字列 | 遊んでいる機種 | Steam
status | 文字列 | 状態．`game_statuses` のどれか | クリア済み
rating | 数値 | 評価．1〜5 | 5
review | 文字列 | レビュー．改行を入れられる | 初めてやったソウルライク作品だったけどすごい良かった

評価は星の文字ではなく数値で持つ．平均を出したり，評価の順に並べたりする機能を追加しやすくするためである．

### 選択肢（配列）

変数名 | 内容
-|-
game_statuses | プレイ中，クリア済み，積みゲー
game_ratings | 1，2，3，4，5

追加フォームと編集フォームのラジオボタンは，この配列から作る．選択肢を増やすときは，配列に書き足す．状態に色を付けるときは `public/style.css` にも書き足す．

### idの決め方

追加するデータの id は，配列の最後のデータの id に1を足した値にする．配列が空のときは1にする．
「配列の長さ+1」にすると，途中のデータを削除したあとに追加したとき，id が重複するためである．

### URLの番号

URLの `:number` に入るのは，id ではなく**配列の番号**（0から始まる）である．例えば `/games/0` は配列の先頭のデータを表す．
そのため，データを削除すると，それより後ろのデータの番号は1つずつ前にずれる．

### 処理の中で使う関数

関数 | 内容
-|-
stars( rating ) | 評価の数値を「★★★☆☆」のような5文字の文字列にして返す

## ページ遷移

### ページ遷移図

```mermaid
stateDiagram-v2
    state "GET /" as top
    state "GET /games<br>一覧" as list
    state "GET /games/create<br>追加フォーム" as create
    state "POST /games<br>追加の処理" as post
    state "GET /games/#58;number<br>詳細" as detail
    state "GET /games/edit/#58;number<br>編集フォーム" as edit
    state "POST /games/update/#58;number<br>更新の処理" as update
    state "GET /games/delete/#58;number<br>削除の処理" as del
    [*] --> top
    top --> list : ゲームとレビュー
    list --> create : ＋ ゲームを追加する
    create --> post : 追加する
    post --> list : リダイレクト
    list --> detail : タイトル
    detail --> edit : 編集
    edit --> update : 更新する
    update --> detail : リダイレクト
    detail --> del : 削除
    del --> list : リダイレクト
```

図では，次のリンクを省略している．

- 全ページのメニュー：一覧（`/games`），アプリ一覧（`/`）
- 詳細と追加フォームの「一覧に戻る」，編集フォームの「詳細に戻る」「一覧に戻る」のリンク

### 追加・編集・削除のあとに表示するページ

操作 | 次に表示するページ | 理由
-|-|-
追加 | 一覧 | 追加したデータが一覧に増えたことを確認できるため
編集 | 編集したデータの詳細 | 変更した内容をすぐに確認できるため
削除 | 一覧 | 削除したデータは詳細を表示できないため

どれもリダイレクト（`res.redirect`）で移動する．処理のURLのまま画面を表示すると，再読み込みしたときに同じ処理がもう一度実行されてしまうためである．

## URLとメソッドの一覧

機能 | メソッド | URL | 結果
-|-|-|-
一覧 | GET | /games | games_list.ejs を表示する
追加フォーム | GET | /games/create | games_new.ejs を表示する
追加 | POST | /games | `/games` へリダイレクトする
詳細 | GET | /games/:number | games_detail.ejs を表示する
編集フォーム | GET | /games/edit/:number | games_edit.ejs を表示する
更新 | POST | /games/update/:number | `/games/:number` へリダイレクトする
削除 | GET | /games/delete/:number | `/games` へリダイレクトする

`/games/create` の処理は `/games/:number` より**先に**書く．逆にすると，`create` が番号として扱われてしまう．

## URLごとの処理

`:number` のデータがないときは，「そのゲームは登録されていません」と表示して処理を終える．

### GET /（トップページ）

- 受け取る値：なし
- 処理：`index.ejs` を表示する．3つのアプリへのリンクが並ぶ．このページは3つのアプリで共通である．

### GET /games（一覧）

- 受け取る値：なし
- 処理：`games` を games_list.ejs に渡す．
- 表示する内容：ID，タイトル，ジャンル，機種，状態，評価（星）の表

### GET /games/create（追加フォーム）

- 受け取る値：なし
- 処理：選択肢の配列を games_new.ejs に渡す．
- 表示する内容：タイトル，ジャンル，機種，状態，評価，レビューの入力欄．タイトル，状態，評価は入力必須にする．

### POST /games（追加）

- 受け取る値（`req.body`）：title，genre，platform，status，rating，review
- 処理：id を決めて，`games` の最後に追加する．rating は `Number()` で数値にする．
- 処理のあと：`/games` へリダイレクトする．

### GET /games/:number（詳細）

- 受け取る値（`req.params`）：number
- 処理：`games[number]` を games_detail.ejs に渡す．
- 表示する内容：ゲームの全項目，編集・削除のボタン，一覧に戻るリンク．レビューの改行もそのまま表示する．

### GET /games/edit/:number（編集フォーム）

- 受け取る値（`req.params`）：number
- 処理：`games[number]` と，選択肢の配列を games_edit.ejs に渡す．
- 表示する内容：今の値が入った入力欄．ラジオボタンは，今の値と同じものに `checked` を付ける．

### POST /games/update/:number（更新）

- 受け取る値：number（`req.params`），title，genre，platform，status，rating，review（`req.body`）
- 処理：`games[number]` の各項目を書き換える．id は変えない．rating は `Number()` で数値にする．
- 処理のあと：`/games/:number` へリダイレクトする．

### GET /games/delete/:number（削除）

- 受け取る値（`req.params`）：number
- 処理：`games.splice( number, 1 )` で配列から取り除く．
- 処理のあと：`/games` へリダイレクトする．

## 授業で説明していない技術

授業の資料で説明されていなかった技術と，それを使った理由を示す．

技術 | 概要 | 採用理由
-|-|-
EJSの中の if文 | `<% if( … ) { %>` と `<% } %>` で囲んだ部分を，条件に合うときだけ表示する | 編集フォームで今の値のラジオボタンに `checked` を付けるため
EJSの include | `<%- include('nav') %>` で，別のテンプレートファイルの内容をその場所に埋め込む．`<%=` と違い，HTMLのタグをそのまま出力する | メニューを1つのファイルにまとめ，全ページで使うため．同じHTMLを各ページに書くと，変更するときに直し忘れが起きる
EJSの `locals` | `locals.site` のように書くと，値が渡されていないときもエラーにならず，`undefined` になる | メニューの `nav.ejs` は3つのアプリで共用していて，`site` が渡されないアプリもあるため
EJSのコメント | `<%# … %>` の中は表示されず，ブラウザにも送られない | テンプレートの中に説明を残すため．HTMLのコメントと違い，利用者には見えない
CSS | HTMLの見た目（色，余白，並べ方など）を指定する．`public/style.css` に書き，`<link rel="stylesheet">` で読み込む | 表やボタンを見やすくするため．1つのファイルにまとめ，3つのアプリで同じ見た目にした
CSSの flex | 要素を横に並べ，幅が足りないときは折り返す | メニューやボタンを横に並べ，狭い画面では折り返すため
CSSの変数 | `--accent: #2f5bd3;` のように名前を付けた値を，`var(--accent)` で使う | 同じ色を何か所も書かずに済み，色の変更が1か所で終わるため
`data-` 属性と CSSの属性セレクタ | HTMLに `data-status="プレイ中"` のような独自の属性を付け，CSSの `.tag[data-status="プレイ中"]` で，その値の要素だけに見た目を指定する | 状態の色を，if文を書かずに変えるため
`<meta name="viewport">` | ページの幅を，スマートフォンなどの画面の幅に合わせる | スマートフォンで開いたときに，文字が小さくなりすぎないようにするため
Expressの `app.locals` | ここに入れた関数や値は，`res.render` で渡さなくても，すべてのテンプレートで使える | 評価を星に変える `stars()` を，一覧・詳細・追加・編集の4つのテンプレートから使うため
textarea | 複数行の文字を入力できる欄を作るHTMLのタグ | レビューは長くなりやすく，改行も入れたいため．`<input type="text">` では改行できない
CSSの `white-space: pre-wrap` | 文字列の中の改行を，そのまま改行として表示する | HTMLでは改行が空白として扱われるので，入力したとおりにレビューを表示するため
input の placeholder | 入力欄が空のときに，薄い文字で例を表示する | 機種の書き方の例を示すため

## 分かっている問題と今後の課題

問題 | 原因 | 直し方の案
-|-|-
古い画面から編集・削除すると，別のデータが対象になることがある | URLに id ではなく配列の番号を使っている | URLに id を使い，id でデータを探す
削除の確認がない．また，削除をGETで行っている | 授業の京葉線のアプリに合わせた | 確認ページを挟み，削除の処理をPOSTにする
サーバ側で入力値を調べていない | ブラウザの `required` だけに頼っている | 追加・更新の処理で，空の値や選択肢にない値を断る
サーバを止めるとデータが消える | 変数に記録している | ファイルやデータベースに保存する
