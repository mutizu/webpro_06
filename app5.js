const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

let station = [
  { id:1, code:"JE01", name:"東京駅"},
  { id:2, code:"JE07", name:"舞浜駅"},
  { id:3, code:"JE12", name:"新習志野駅"},
  { id:4, code:"JE13", name:"幕張豊砂駅"},
  { id:5, code:"JE14", name:"海浜幕張駅"},
  { id:6, code:"JE05", name:"新浦安駅"},
];
app.get("/keiyo", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('db2', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  let id = req.query.id;
  let code = req.query.code;
  let name = req.query.name;
  let newdata = { id: id, code: code, name: name };
  station.push( newdata );
  res.redirect('/public/keiyo_add.html');
});

let station2 = [
  { id:1, code:"JE01", name:"東京駅", change:"総武本線，中央線，etc", passengers:403831, distance:0 },
  { id:2, code:"JE02", name:"八丁堀駅", change:"日比谷線", passengers:31071, distance:1.2 },
  { id:3, code:"JE05", name:"新木場駅", change:"有楽町線，りんかい線", passengers:67206, distance:7.4 },
  { id:4, code:"JE07", name:"舞浜駅", change:"舞浜リゾートライン", passengers:76156, distance:12.7 },
  { id:5, code:"JE12", name:"新習志野駅", change:"", passengers:11655, distance:28.3 },
  { id:6, code:"JE17", name:"千葉みなと駅", change:"千葉都市モノレール", passengers:16602, distance:39.0 },
  { id:7, code:"JE18", name:"蘇我駅", change:"内房線，外房線", passengers:31328, distance:43.0 },
];

// 一覧
app.get("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('keiyo2', { data: station2 });
});

// 新規登録のフォームへ（/keiyo2/:number より先に書く）
app.get("/keiyo2/create", (req, res) => {
  res.redirect('/public/keiyo2_new.html');
});

// 詳細表示（Read）
app.get("/keiyo2/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  if( detail == undefined ) {
    res.status(404).send('その駅は登録されていません');
    return;
  }
  res.render('keiyo2_detail', { id: number, data: detail });
});

// 新規登録の処理（Create）
app.post("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  // 削除したあとでもIDが重複しないように，最後のIDの次の番号にする
  let id = 1;
  if( station2.length > 0 ) id = station2[ station2.length - 1 ].id + 1;
  station2.push( {
    id: id,
    code: req.body.code,
    name: req.body.name,
    change: req.body.change,
    passengers: Number( req.body.passengers ),
    distance: Number( req.body.distance )
  } );
  console.log( station2 );
  res.redirect('/keiyo2');
});

// 編集フォーム（Update）
app.get("/keiyo2/edit/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  if( detail == undefined ) {
    res.status(404).send('その駅は登録されていません');
    return;
  }
  res.render('keiyo2_edit', { id: number, data: detail });
});

// 更新の処理（Update）
app.post("/keiyo2/update/:number", (req, res) => {
  // 本来は各項目が正しいか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  if( station2[ number ] == undefined ) {
    res.status(404).send('その駅は登録されていません');
    return;
  }
  station2[ number ].code = req.body.code;
  station2[ number ].name = req.body.name;
  station2[ number ].change = req.body.change;
  station2[ number ].passengers = Number( req.body.passengers );
  station2[ number ].distance = Number( req.body.distance );
  console.log( station2 );
  // 変更した結果が確認できるように詳細ページへ移動する
  res.redirect('/keiyo2/' + number);
});

// 削除の処理（Delete）
app.get("/keiyo2/delete/:number", (req, res) => {
  // 本来は削除する番号が存在するか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  if( station2[ number ] == undefined ) {
    res.status(404).send('その駅は登録されていません');
    return;
  }
  station2.splice( number, 1 );
  res.redirect('/keiyo2');
});

let games = [
  { id:1, title:"Minecraft", genre:"サンドボックス", platform:"PC" },
  { id:2, title:"崩壊：スターレイル", genre:"RPG", platform:"スマホ" },
  { id:3, title:"PEAK", genre:"協力アクション", platform:"PC" },
  { id:4, title:"Shadowverse: Worlds Beyond", genre:"カードゲーム", platform:"スマホ" },
];

app.get("/games", (req, res) => {
  res.render('games', { data: games });
});

app.get("/games_add", (req, res) => {
  let title = req.query.title;
  let genre = req.query.genre;
  let platform = req.query.platform;
  let newdata = { id: games.length + 1, title: title, genre: genre, platform: platform };
  games.push( newdata );
  res.render('games', { data: games });
});

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // ここに勝敗の判定を入れる
  // 以下の数行は人間の勝ちの場合の処理なので，
  // 判定に沿ってあいこと負けの処理を追加する
  judgement = '勝ち';
  win += 1;
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});

// じゃんけん（ラジオボタン版）
// /public/janken2.html か janken2.ejs のフォームから hand, win, total を受け取る
app.get("/janken2", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';

  // 勝敗の判定
  if( hand == cpu ) {
    judgement = 'あいこ';
  } else if( (hand=='グー' && cpu=='チョキ') || (hand=='チョキ' && cpu=='パー') || (hand=='パー' && cpu=='グー') ) {
    judgement = '勝ち';
    win += 1;
  } else {
    judgement = '負け';
  }
  total += 1;

  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken2', display );
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
