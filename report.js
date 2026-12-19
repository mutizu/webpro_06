"use strict";
// レポート用のWebアプリ
// 起動：node report.js → http://localhost:8080/decks
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// ===== 1. シャドバ デッキ管理 =====

// クラスの選択肢（編集フォームのラジオボタンで使う）
const deck_classes = [ "エルフ", "ロイヤル", "ウィッチ", "ドラゴン", "ナイトメア", "ビショップ", "ネメシス" ];

// 勝ち数・負け数は持たせない（対戦履歴を記録すると，そこから自動で数える）
let decks = [
  { id:1, name:"海賊ロイヤル", class:"ロイヤル", memo:"金貨の管理と旗のカウントを良く見ないと事故る．アルメリゼ着地で簡単に．" },
  { id:2, name:"秘術ウィッチ（引っ越し入）", class:"ウィッチ", memo:"土20溜まったら相手がリタイアしていく．キマイラ手札に持ってませんよ？" },
  { id:3, name:"うさぎビショップ", class:"ビショップ", memo:"アグロミッドレンジコントロール枯渇，tire1めっちゃ勝てるでもおもんない" },
  { id:4, name:"証拠ナイトメア", class:"ナイトメア", memo:"徒姫＆大佐ナイトメアに改名しませんか？ガロゼ投げんのが一番気持ちいい．" },
];

// 一覧
app.get("/decks", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('decks', { data: decks });
});

// 新規登録のフォームへ（/decks/:number より先に書く）
app.get("/decks/create", (req, res) => {
  res.redirect('/public/decks_new.html');
});

// 詳細表示（Read）
app.get("/decks/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = decks[ number ];
  if( detail == undefined ) {
    res.send('そのデッキは登録されていません');
    return;
  }
  res.render('decks_detail', { id: number, data: detail });
});

// 新規登録の処理（Create）
app.post("/decks", (req, res) => {
  // 本来は各項目が正しいか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  // 削除したあとでもIDが重複しないように，最後のIDの次の番号にする
  let id = 1;
  if( decks.length > 0 ) id = decks[ decks.length - 1 ].id + 1;
  decks.push( {
    id: id,
    name: req.body.name,
    class: req.body.class,
    memo: req.body.memo
  } );
  console.log( decks );
  res.redirect('/decks');
});

// 編集フォーム（Update）
app.get("/decks/edit/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = decks[ number ];
  if( detail == undefined ) {
    res.send('そのデッキは登録されていません');
    return;
  }
  res.render('decks_edit', { id: number, data: detail, classes: deck_classes });
});

// 更新の処理（Update）
app.post("/decks/update/:number", (req, res) => {
  // 本来は各項目が正しいか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  if( decks[ number ] == undefined ) {
    res.send('そのデッキは登録されていません');
    return;
  }
  decks[ number ].name = req.body.name;
  decks[ number ].class = req.body.class;
  decks[ number ].memo = req.body.memo;
  console.log( decks );
  // 変更した結果が確認できるように詳細ページへ移動する
  res.redirect('/decks/' + number);
});

// 削除の処理（Delete）
app.get("/decks/delete/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  if( decks[ number ] == undefined ) {
    res.send('そのデッキは登録されていません');
    return;
  }
  decks.splice( number, 1 );
  console.log( decks );
  res.redirect('/decks');
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
