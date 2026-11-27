# レポート用Webアプリの設計

京葉線の駅のシステムと同じように，一覧表示をベースにしたWebアプリを3つ作る．
どのアプリも，データの **一覧・詳細表示・追加・削除・変更** ができるようにする．
データはDBではなく，サーバの変数（配列）の中に記録する．

| | アプリ | 一覧のURL | 扱うデータ |
|---|---|---|---|
| 1 | シャドバ デッキ管理 | /decks | Shadowverse: Worlds Beyond で使っているデッキと戦績 |
| 2 | プレイ中のゲームとレビュー | /games | 遊んでいるゲームと，その評価・感想 |
| 3 | やることリスト | /todos | やること・期限・優先度・進み具合 |

URLは京葉線のシステムと同じREST APIの形に統一する（3つとも同じ操作で使えるようにする）．

機能 | メソッド | リソース名（例：/decks）
-|-|-
一覧 | GET | /decks
新規登録（フォーム） | GET | /decks/create → /public/decks_new.html
新規登録（処理） | POST | /decks
詳細表示 | GET | /decks/:number
編集（フォーム） | GET | /decks/edit/:number
更新（処理） | POST | /decks/update/:number
削除（処理） | GET | /decks/delete/:number

---

## 1. シャドバ デッキ管理

### 対象
Shadowverse: Worlds Beyond で組んだデッキを記録し，デッキごとの勝ち数・負け数から勝率を確認するアプリ．
どのデッキが強いかを比べて，ランクマッチで使うデッキを選ぶために使う．

### スキーマ（decks）

項目名 | 型 | 内容 | 例
-|-|-|-
id | 数値 | 通し番号（登録時に，最後のIDの次の番号を自動で付与） | 1
name | 文字列 | デッキ名 | 進化ロイヤル
class | 文字列 | クラス（エルフ，ロイヤル，ウィッチ，ドラゴン，ナイトメア，ビショップ，ネメシス） | ロイヤル
type | 文字列 | タイプ（アグロ／ミッドレンジ／コントロール） | ミッドレンジ
win | 数値 | 勝ち数 | 12
lose | 数値 | 負け数 | 8
memo | 文字列 | 立ち回りのメモ | 序盤は盤面を取ることを優先する

勝率（win ÷ (win + lose)）はデータとして保存せず，表示するときに計算する．

### ページ一覧

URL | 内容
-|-
GET /decks | 一覧（デッキ名・クラス・タイプ・勝率）
GET /decks/create | 登録フォーム（/public/decks_new.html）へ移動
POST /decks | 登録処理 → 一覧へ
GET /decks/:number | 詳細（全項目）
GET /decks/edit/:number | 編集フォーム（勝ち数・負け数の更新もここで行う）
POST /decks/update/:number | 更新処理 → 詳細へ
GET /decks/delete/:number | 削除処理 → 一覧へ（詳細ページから実行）

### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> list
list : /decks
detail : /decks/#colon;number
create : /decks/create
form_new : /public/decks_new.html
post_new : POST /decks
form_edit : /decks/edit/#colon;number
update : POST /decks/update/#colon;number
del : /decks/delete/#colon;number
list --> detail : デッキ名を選択
detail --> list : 一覧に戻る
list --> create : 追加する
create --> form_new : リダイレクト
form_new --> post_new : 登録
post_new --> list : リダイレクト
detail --> form_edit : 編集
form_edit --> update : 更新
update --> detail : リダイレクト
detail --> del : 削除
del --> list : リダイレクト
```

---

## 2. プレイ中のゲームとレビュー

### 対象
自分が遊んでいる・遊んだゲームを一覧にして，評価と感想を記録するアプリ．
授業で作った「好きなゲーム一覧」（/games）に，評価・感想・プレイ状況の項目を加えて発展させる．

### スキーマ（games）

項目名 | 型 | 内容 | 例
-|-|-|-
id | 数値 | 通し番号（登録時に，最後のIDの次の番号を自動で付与） | 1
title | 文字列 | タイトル | Minecraft
genre | 文字列 | ジャンル | サンドボックス
platform | 文字列 | 遊んでいる機種 | PC
status | 文字列 | プレイ状況（プレイ中／クリア済み／積みゲー） | プレイ中
rating | 数値 | 評価（1〜5） | 5
review | 文字列 | 感想 | MODを入れると無限に遊べる

### ページ一覧

URL | 内容
-|-
GET /games | 一覧（タイトル・ジャンル・プレイ状況・評価）
GET /games/create | 登録フォーム（/public/games_new.html）へ移動
POST /games | 登録処理 → 一覧へ
GET /games/:number | 詳細（全項目）
GET /games/edit/:number | 編集フォーム（今の値が入った状態で表示）
POST /games/update/:number | 更新処理 → 詳細へ
GET /games/delete/:number | 削除処理 → 一覧へ（詳細ページから実行）

### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> list
list : /games
detail : /games/#colon;number
create : /games/create
form_new : /public/games_new.html
post_new : POST /games
form_edit : /games/edit/#colon;number
update : POST /games/update/#colon;number
del : /games/delete/#colon;number
list --> detail : タイトルを選択
detail --> list : 一覧に戻る
list --> create : 追加する
create --> form_new : リダイレクト
form_new --> post_new : 登録
post_new --> list : リダイレクト
detail --> form_edit : 編集
form_edit --> update : 更新
update --> detail : リダイレクト
detail --> del : 削除
del --> list : リダイレクト
```

---

## 3. やることリスト

### 対象
やることを期限・優先度つきで記録し，進み具合（未着手／作業中／完了）を管理するアプリ．
デッキ管理やゲームレビューが「記録して見返す」アプリなのに対して，
こちらは状態をどんどん変えていく使い方をする．
課題や予定の締め切りを見落とさないために使う．

### スキーマ（todos）

項目名 | 型 | 内容 | 例
-|-|-|-
id | 数値 | 通し番号（登録時に，最後のIDの次の番号を自動で付与） | 1
title | 文字列 | やること | Webプロのレポートを書く
deadline | 文字列 | 期限（YYYY-MM-DD） | 2026-11-20
priority | 文字列 | 優先度（高／中／低） | 高
status | 文字列 | 状態（未着手／作業中／完了） | 作業中
memo | 文字列 | メモ | 仕様書は3部構成にする

### ページ一覧

URL | 内容
-|-
GET /todos | 一覧（やること・期限・優先度・状態）
GET /todos/create | 登録フォーム（/public/todos_new.html）へ移動
POST /todos | 登録処理 → 一覧へ
GET /todos/:number | 詳細（全項目）
GET /todos/edit/:number | 編集フォーム（状態を「完了」にするのもここで行う）
POST /todos/update/:number | 更新処理 → 詳細へ
GET /todos/delete/:number | 削除処理 → 一覧へ（詳細ページから実行）

### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> list
list : /todos
detail : /todos/#colon;number
create : /todos/create
form_new : /public/todos_new.html
post_new : POST /todos
form_edit : /todos/edit/#colon;number
update : POST /todos/update/#colon;number
del : /todos/delete/#colon;number
list --> detail : やることを選択
detail --> list : 一覧に戻る
list --> create : 追加する
create --> form_new : リダイレクト
form_new --> post_new : 登録
post_new --> list : リダイレクト
detail --> form_edit : 編集
form_edit --> update : 更新
update --> detail : リダイレクト
detail --> del : 削除
del --> list : リダイレクト
```

---

## 共通の方針

- 一覧から詳細へは，配列の番号をURLに入れて移動する（例：/decks/0）．値は req.params で受け取る（パスパラメータ）．
- /decks/create は /decks/:number より先に書く（逆にすると create が番号として扱われる）．
- 登録・編集のフォームは method="POST" で送り，値は req.body で受け取る（app.use(express.urlencoded({ extended: true })) を使う）．数値の項目は Number() で変換する．
- 登録・更新・削除のあとはリダイレクトして，結果が確認できるページに戻す（登録・削除は一覧，更新は詳細）．
- 削除は詳細ページから実行し，実行前に確認ダイアログを表示する．
- 各JSファイルの先頭に "use strict"; を付ける．
- 仕様書は，利用者向け・管理者向け・開発者向けの3部構成で別途作成する．
