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
const deck_types = [ "アグロ", "ミッドレンジ", "コントロール" ];

let decks = [
  { id:1, name:"進化ロイヤル", class:"ロイヤル", type:"ミッドレンジ", win:12, lose:8, memo:"序盤は盤面を取ることを優先する" },
  { id:2, name:"アグロエルフ", class:"エルフ", type:"アグロ", win:9, lose:7, memo:"序盤から展開して早めに相手の体力を削る" },
  { id:3, name:"ランプドラゴン", class:"ドラゴン", type:"コントロール", win:5, lose:6, memo:"PPを増やして大型フォロワーで押し切る" },
  { id:4, name:"スペルウィッチ", class:"ウィッチ", type:"コントロール", win:3, lose:4, memo:"スペルで盤面を処理しながら終盤まで耐える" },
];

// 一覧
app.get("/decks", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('decks', { data: decks });
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
