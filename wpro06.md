# webpro_06のページ遷移図

### じゃんけん関係
#### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> /public/janken.html
/public/janken.html --> /janken:手を選択(1)
/janken --> /janken:手を選択(2)
```

#### (1)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | text | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | 0
total | hidden | 対戦数 | 0

#### (2)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | text | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | これまでの勝利数
total | hidden | 対戦数 | これまでの対戦数


### じゃんけん（ラジオボタン版）
#### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> /public/janken2.html
/public/janken2.html --> /janken2:手を選択(3)
/janken2 --> /janken2:手を選択(4)
```

#### (3)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | radio | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | 0
total | hidden | 対戦数 | 0

#### (4)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | radio | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | これまでの勝利数
total | hidden | 対戦数 | これまでの対戦数

### 京葉線の駅（REST API版：一覧・詳細・登録・編集・削除）

#### 機能とリソース名

機能 | メソッド | リソース名 | 内容
-|-|-|-
一覧 | GET | /keiyo2 | 駅の一覧を表示
新規登録（フォーム） | GET | /keiyo2/create | 登録フォーム /public/keiyo2_new.html へ移動
新規登録（処理） | POST | /keiyo2 | 駅を追加して一覧へ
詳細表示 | GET | /keiyo2/:number | 駅の詳細を表示
編集（フォーム） | GET | /keiyo2/edit/:number | 今の値が入った編集フォームを表示
更新（処理） | POST | /keiyo2/update/:number | 駅の情報を書き換えて詳細へ
削除（処理） | GET | /keiyo2/delete/:number | 駅を削除して一覧へ（詳細ページから実行）

#### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> list
list : /keiyo2
detail : /keiyo2/#colon;number
create : /keiyo2/create
form_new : /public/keiyo2_new.html
post_new : POST /keiyo2
form_edit : /keiyo2/edit/#colon;number
update : POST /keiyo2/update/#colon;number
del : /keiyo2/delete/#colon;number
list --> detail : 駅名を選択
detail --> list : 駅一覧に戻る
list --> create : 駅を追加する
create --> form_new : リダイレクト
form_new --> post_new : 登録
post_new --> list : リダイレクト
detail --> form_edit : 編集
form_edit --> update : 更新
update --> detail : リダイレクト
detail --> del : 削除
del --> list : リダイレクト
```

#### スキーマ（station2）

項目名 | 型 | 内容 | 例
-|-|-|-
id | 数値 | 通し番号（登録時に，最後のIDの次の番号を自動で付与） | 1
code | 文字列 | 駅コード | JE01
name | 文字列 | 駅名 | 東京駅
change | 文字列 | 乗り換え線 | 総武本線，中央線，etc
passengers | 数値 | 乗車人員（1日平均，人） | 403831
distance | 数値 | 東京駅からの距離（km） | 0
