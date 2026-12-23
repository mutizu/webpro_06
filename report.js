"use strict";
// レポート用のWebアプリ
// 起動：node report.js → http://localhost:8080/ （トップページから各アプリへ）
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// トップページ：3つのアプリへのリンクを並べる
app.get("/", (req, res) => {
  res.render('index');
});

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

// 勝率を「60%」のような文字にする（試合数が0なら「-」）
function rate( win, total ) {
  if( total == 0 ) return '-';
  return Math.floor( win / total * 100 ) + '%';
}
// テンプレートからも rate() を使えるようにする
app.locals.rate = rate;

// 対戦履歴から，あるデッキの勝ち数と試合数を数える
function deckRecord( deck_id ) {
  let win = 0;
  let total = 0;
  for( let m of matches ) {
    if( m.deck_id != deck_id ) continue;
    if( m.mode != "ランクマッチ" ) continue;
    total += 1;
    if( m.result == "勝ち" ) win += 1;
  }
  return { win: win, total: total };
}

// idからデッキ名を探す（見つからなければ削除されたデッキ）
function deckName( id ) {
  for( let d of decks ) {
    if( d.id == id ) return d.name;
  }
  return "（削除されたデッキ）";
}

// 一覧
app.get("/decks", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  // デッキごとの戦績を対戦履歴から数える
  const records = [];
  for( let d of decks ) records.push( deckRecord( d.id ) );
  res.render('decks', { data: decks, records: records });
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
  res.render('decks_detail', { id: number, data: detail, record: deckRecord( detail.id ) });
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

// ===== 2. 対戦履歴 =====

// 選択肢
const match_modes = [ "ランクマッチ", "ルームマッチ" ];
const match_turns = [ "先攻", "後攻" ];
const match_results = [ "勝ち", "負け" ];

// 今日の日付を「2026-12-22」の形で返す（登録フォームの初期値に使う）
function today() {
  const d = new Date();
  const month = String( d.getMonth() + 1 ).padStart( 2, '0' );
  const day = String( d.getDate() ).padStart( 2, '0' );
  return d.getFullYear() + '-' + month + '-' + day;
}

// 1試合が1つのオブジェクト．deck_id で使ったデッキを表す
let matches = [
  { id:1, date:"2026-12-12", deck_id:1, mode:"ランクマッチ", opponent:"ナイトメア", opponent_type:"証拠ナイトメア", turn:"先攻", result:"勝ち", turns:8, memo:"理論値先に削りきった" },
  { id:2, date:"2026-12-12", deck_id:1, mode:"ランクマッチ", opponent:"ロイヤル", opponent_type:"証拠ロイヤル", turn:"後攻", result:"負け", turns:6, memo:"探偵もしくは殺人鬼！探偵が疾走するなよ" },
  { id:3, date:"2026-12-13", deck_id:2, mode:"ランクマッチ", opponent:"ビショップ", opponent_type:"うさぎビショップ", turn:"先攻", result:"負け", turns:10, memo:"地に満ちてよ！手札捨てたら進化にナーフをするべき" },
  { id:4, date:"2026-12-13", deck_id:3, mode:"ルームマッチ", opponent:"ドラゴン", opponent_type:"フェイスドラゴン", turn:"後攻", result:"勝ち", turns:9, memo:"顔ばっか殴って面処理しないのはよくないアグロで殴りきってやりましたよ" },
  { id:5, date:"2026-12-14", deck_id:4, mode:"ランクマッチ", opponent:"ロイヤル", opponent_type:"海賊ロイヤル", turn:"後攻", result:"勝ち", turns:8, memo:"ガロゼ投げて勝ち" },
  { id:6, date:"2026-12-14", deck_id:3, mode:"ランクマッチ", opponent:"ネメシス", opponent_type:"謎のネメシス", turn:"先攻", result:"勝ち", turns:7, memo:"新AF？普通にガンダム作られてたら負けてた" },
];

// 一覧
app.get("/matches", (req, res) => {
  const deck = req.query.deck || "";
  const rows = [];
  let win = 0;
  for( let i = 0; i < matches.length; i++ ) {
    const m = matches[i];
    if( deck != "" && m.deck_id != deck ) continue;
    // number は詳細ページのURLに使う配列の番号
    rows.push( { number: i, data: m, deck_name: deckName( m.deck_id ) } );
    if( m.result == "勝ち" ) win += 1;
  }
  // 日付の新しい順に並べる
  rows.sort( (a, b) => {
    if( a.data.date != b.data.date ) return a.data.date < b.data.date ? 1 : -1;
    return b.data.id - a.data.id;
  } );
  res.render('matches', { rows: rows, win: win, deck: deck });
});

// 登録フォーム（デッキの一覧が必要なので，静的なHTMLではなくテンプレートにする）
// /matches/:number より先に書く
app.get("/matches/create", (req, res) => {
  res.render('matches_new', {
    decks: decks, classes: deck_classes, modes: match_modes, turns: match_turns, results: match_results,
    today: today()
  });
});

// 詳細表示（Read）
app.get("/matches/:number", (req, res) => {
  const number = req.params.number;
  const detail = matches[ number ];
  if( detail == undefined ) {
    res.send('その対戦は登録されていません');
    return;
  }
  res.render('matches_detail', { id: number, data: detail, deck_name: deckName( detail.deck_id ) });
});

// 登録の処理（Create）
app.post("/matches", (req, res) => {
  // 本来は各項目が正しいか厳重にチェックする
  let id = 1;
  if( matches.length > 0 ) id = matches[ matches.length - 1 ].id + 1;
  matches.push( {
    id: id,
    date: req.body.date,
    deck_id: Number( req.body.deck_id ),
    mode: req.body.mode,
    opponent: req.body.opponent,
    opponent_type: req.body.opponent_type,
    turn: req.body.turn,
    result: req.body.result,
    turns: Number( req.body.turns ),
    memo: req.body.memo
  } );
  console.log( matches );
  res.redirect('/matches');
});

// 編集フォーム（Update）
app.get("/matches/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = matches[ number ];
  if( detail == undefined ) {
    res.send('その対戦は登録されていません');
    return;
  }
  res.render('matches_edit', {
    id: number, data: detail,
    decks: decks, classes: deck_classes, modes: match_modes, turns: match_turns, results: match_results
  });
});

// 更新の処理（Update）
app.post("/matches/update/:number", (req, res) => {
  // 本来は各項目が正しいか厳重にチェックする
  const number = req.params.number;
  const m = matches[ number ];
  if( m == undefined ) {
    res.send('その対戦は登録されていません');
    return;
  }
  m.date = req.body.date;
  m.deck_id = Number( req.body.deck_id );
  m.mode = req.body.mode;
  m.opponent = req.body.opponent;
  m.opponent_type = req.body.opponent_type;
  m.turn = req.body.turn;
  m.result = req.body.result;
  m.turns = Number( req.body.turns );
  m.memo = req.body.memo;
  console.log( matches );
  // 変更した結果が確認できるように詳細ページへ移動する
  res.redirect('/matches/' + number);
});

// 削除の処理（Delete）
app.get("/matches/delete/:number", (req, res) => {
  const number = req.params.number;
  if( matches[ number ] == undefined ) {
    res.send('その対戦は登録されていません');
    return;
  }
  matches.splice( number, 1 );
  console.log( matches );
  res.redirect('/matches');
});

// ===== 3. やることリスト =====

// 選択肢
const todo_priorities = [ "最高", "高", "中", "低" ];
const todo_statuses = [ "未着手", "作業中", "完了" ];

// 期限は「なし」や「2027-1-??」のような書き方もしたいので，日付ではなく文字列で持つ
let todos = [
  { id:1, title:"Webプロのレポート", deadline:"2026-12-25", priority:"高", status:"作業中", memo:"仕様書がまだ" },
  { id:2, title:"自作ゲーム", deadline:"なし", priority:"高", status:"作業中", memo:"細かい所がまだ" },
  { id:3, title:"AIクネクネで作ってる謎のなんか", deadline:"なし", priority:"低", status:"作業中", memo:"作り込みが微妙" },
  { id:4, title:"デーサイの再テスト", deadline:"2027-1-??", priority:"最高", status:"未着手", memo:"まだ全く対策してないです" },
  { id:5, title:"デスクトップ組む", deadline:"なし", priority:"中", status:"作業中", memo:"お金が溜まったら...ね？" },
];

// 一覧
app.get("/todos", (req, res) => {
  // 完了していないものの数を数える
  let left = 0;
  for( let t of todos ) {
    if( t.status != "完了" ) left += 1;
  }
  res.render('todos', { data: todos, left: left });
});

// 追加のフォーム（/todos/:number より先に書く）
app.get("/todos/create", (req, res) => {
  res.render('todos_new', { priorities: todo_priorities, statuses: todo_statuses });
});

// 詳細表示（Read）
app.get("/todos/:number", (req, res) => {
  const number = req.params.number;
  const detail = todos[ number ];
  if( detail == undefined ) {
    res.send('そのやることは登録されていません');
    return;
  }
  res.render('todos_detail', { id: number, data: detail });
});

// 追加の処理（Create）
app.post("/todos", (req, res) => {
  // 本来は各項目が正しいか厳重にチェックする
  let id = 1;
  if( todos.length > 0 ) id = todos[ todos.length - 1 ].id + 1;
  let deadline = req.body.deadline;
  if( deadline == "" ) deadline = "なし";  // 期限を書かなかったら「なし」にする
  todos.push( {
    id: id,
    title: req.body.title,
    deadline: deadline,
    priority: req.body.priority,
    status: req.body.status,
    memo: req.body.memo
  } );
  console.log( todos );
  res.redirect('/todos');
});

// 編集フォーム（Update）
app.get("/todos/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = todos[ number ];
  if( detail == undefined ) {
    res.send('そのやることは登録されていません');
    return;
  }
  res.render('todos_edit', { id: number, data: detail, priorities: todo_priorities, statuses: todo_statuses });
});

// 更新の処理（Update）
app.post("/todos/update/:number", (req, res) => {
  // 本来は各項目が正しいか厳重にチェックする
  const number = req.params.number;
  const t = todos[ number ];
  if( t == undefined ) {
    res.send('そのやることは登録されていません');
    return;
  }
  let deadline = req.body.deadline;
  if( deadline == "" ) deadline = "なし";
  t.title = req.body.title;
  t.deadline = deadline;
  t.priority = req.body.priority;
  t.status = req.body.status;
  t.memo = req.body.memo;
  console.log( todos );
  res.redirect('/todos/' + number);
});

// 削除の処理（Delete）
app.get("/todos/delete/:number", (req, res) => {
  const number = req.params.number;
  if( todos[ number ] == undefined ) {
    res.send('そのやることは登録されていません');
    return;
  }
  todos.splice( number, 1 );
  console.log( todos );
  res.redirect('/todos');
});

// ===== 4. プレイ中のゲームとレビュー =====

// 選択肢
const game_statuses = [ "プレイ中", "クリア済み", "積みゲー" ];
const game_ratings = [ 1, 2, 3, 4, 5 ];

// review の中の \n は改行
let games = [
  { id:1, title:"Shadowverse: Worlds Beyond", genre:"カードゲーム", platform:"スマホ", status:"プレイ中", rating:3, review:"頭ワンドリアリスちゃん追加されるからやる気でてる" },
  { id:2, title:"Hollow Knight", genre:"メトロイドヴァニア", platform:"Steam", status:"クリア済み", rating:5, review:"初めてやったソウルライク作品だったけどすごい良かった\n光輝は諦めました" },
  { id:3, title:"魔法少女ノ魔女裁判", genre:"ビジュアルノベル", platform:"Steam", status:"クリア済み", rating:5, review:"🌸:ちょっと待って！それはおかしいよ！瓶を炙ったら炙り瓶になるよ！" },
  { id:4, title:"終焉魔女の旅々", genre:"カードゲーム", platform:"Steam", status:"プレイ中", rating:4, review:"ほぼ「Slay the Spire」キャラが可愛い女の子になって自作カード一枚だけ作れるのがGOOD\nでも学マスみたいにループが強いから後半消化ゲー" },
  { id:5, title:"PUKEY GODDESS SHOT TRICK", genre:"カードゲーム？", platform:"Steam", status:"プレイ中", rating:4, review:"はっきり言ってゲーム性は皆無99口移しして勝ちの割とクソゲー\nでもファムが可愛いからオールおっけい！ダーリン〜！" },
];

// 評価（1〜5）を「★★★☆☆」のような文字にする
function stars( rating ) {
  let s = "";
  for( let i = 1; i <= 5; i++ ) {
    if( i <= rating ) s += "★";
    else s += "☆";
  }
  return s;
}
app.locals.stars = stars;

// 一覧
app.get("/games", (req, res) => {
  res.render('games_list', { data: games });
});

// 追加のフォーム（/games/:number より先に書く）
app.get("/games/create", (req, res) => {
  res.render('games_new', { statuses: game_statuses, ratings: game_ratings });
});

// 詳細表示（Read）
app.get("/games/:number", (req, res) => {
  const number = req.params.number;
  const detail = games[ number ];
  if( detail == undefined ) {
    res.send('そのゲームは登録されていません');
    return;
  }
  res.render('games_detail', { id: number, data: detail });
});

// 追加の処理（Create）
app.post("/games", (req, res) => {
  // 本来は各項目が正しいか厳重にチェックする
  let id = 1;
  if( games.length > 0 ) id = games[ games.length - 1 ].id + 1;
  games.push( {
    id: id,
    title: req.body.title,
    genre: req.body.genre,
    platform: req.body.platform,
    status: req.body.status,
    rating: Number( req.body.rating ),
    review: req.body.review
  } );
  console.log( games );
  res.redirect('/games');
});

// 編集フォーム（Update）
app.get("/games/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = games[ number ];
  if( detail == undefined ) {
    res.send('そのゲームは登録されていません');
    return;
  }
  res.render('games_edit', { id: number, data: detail, statuses: game_statuses, ratings: game_ratings });
});

// 更新の処理（Update）
app.post("/games/update/:number", (req, res) => {
  const number = req.params.number;
  const g = games[ number ];
  if( g == undefined ) {
    res.send('そのゲームは登録されていません');
    return;
  }
  g.title = req.body.title;
  g.genre = req.body.genre;
  g.platform = req.body.platform;
  g.status = req.body.status;
  g.rating = Number( req.body.rating );
  g.review = req.body.review;
  console.log( games );
  res.redirect('/games/' + number);
});

// 削除の処理（Delete）
app.get("/games/delete/:number", (req, res) => {
  const number = req.params.number;
  if( games[ number ] == undefined ) {
    res.send('そのゲームは登録されていません');
    return;
  }
  games.splice( number, 1 );
  console.log( games );
  res.redirect('/games');
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
