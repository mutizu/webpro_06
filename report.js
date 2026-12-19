"use strict";
// レポート用のWebアプリ
// 起動：node report.js → http://localhost:8080/decks
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// ===== 1. シャドバ デッキ管理 =====

// クラスとタイプの選択肢（編集フォームのラジオボタンで使う）
const deck_classes = [ "エルフ", "ロイヤル", "ウィッチ", "ドラゴン", "ナイトメア", "ビショップ", "ネメシス" ];

let decks = [
  { id:1, name:"海賊ロイヤル", class:"ロイヤル", win:12, lose:8, memo:"金貨の管理と旗のカウントを良く見ないと事故る．アルメリゼ着地で簡単に．" },
  { id:2, name:"秘術ウィッチ（引っ越し入）", class:"ウィッチ", win:9, lose:7, memo:"土20溜まったら相手がリタイアしていく．キマイラ手札に持ってませんよ？" },
  { id:3, name:"うさぎビショップ", class:"ビショップ", win:5, lose:6, memo:"アグロミッドレンジコントロール枯渇，tire1めっちゃ勝てるでもおもんない" },
  { id:4, name:"証拠ナイトメア", class:"ナイトメア", win:3, lose:4, memo:"徒姫＆大佐ナイトメアに改名しませんか？ガロゼ投げんのが一番気持ちいい．" },
];

// 一覧
app.get("/decks", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('decks', { data: decks });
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

app.listen(8080, () => console.log("Example app listening on port 8080!"));
