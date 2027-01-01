# games

ブラウザで遊べるゲームの置き場。スマホでもパソコンでも動く。

遊ぶ場所：https://kotaroyatabe0235.github.io/games/

| ゲーム | 中身 |
| --- | --- |
| [星が落ちる前に](https://kotaroyatabe0235.github.io/games/hoshi/) | 全10話の空戦。国境のスクランブルから、落ちてくる宇宙ステーション、雲の上の母艦、雪山の砲、台風の目、昇るロケット、オーロラの海、降りてくる星の中まで。出撃前に武装と機体の調整を選ぶ。話ごとに得点と記録が残る |
| [湾岸スプリント](https://kotaroyatabe0235.github.io/games/wangan/) | 首都高のカーレース。汐留からレインボーブリッジを渡り、湾岸線へ抜ける約9キロのほか、いろは坂と東海北陸道をもとにしたコースを6台で競う。昼・夕暮れ・夜がある。タイムアタックつき |
| [うちに隕石](https://kotaroyatabe0235.github.io/games/inseki/) | カメラに映った自分の部屋に隕石が降ってくる運動ゲーム。手とひざで割る、しゃがむ、横によける、ジャンプする、その場で走って道を進む、ボスを直接なぐる。1ステージ3分くらいで全5ステージ、あいだは好きなだけ休める |
| [脳トレ](https://kotaroyatabe0235.github.io/games/noutore/) | 1日5分の練習。一瞬だけ出る絵を見分ける、短い話を読んで話す |
| [ばいきん ばいばい](https://kotaroyatabe0235.github.io/games/hamigaki/) | 子どものはみがき用。ひかる場所を順番にみがくと、ばいきんが消える。じぶんみがきと、しあげみがきの時間を選べて、みがいた日に星がつく |
| [五つの灯](https://kotaroyatabe0235.github.io/games/akari/) | 横スクロールの剣のアクション。銀の髪の剣士が、森・海の底・雲の上の社・氷原・影の城をめぐって五つの灯をともし、姫を迎えにゆく。全5面 |
| [鉄と重油](https://kotaroyatabe0235.github.io/games/robo/) | 重いロボットの3Dアクション。報酬で部品を買って機体を組み、全10ステージの依頼をこなす。弾代・修理代・街の弁償が報酬から引かれる。1対1のアリーナもある |
| [壊走](https://kotaroyatabe0235.github.io/games/kaisou/) | ぶつけて潰すカーレース。夕焼けの埠頭、真夜中の環状線、赤い谷、凍る峠の4面を2周する。破壊モードは壊した点で称号が決まり（いちばん上は破壊神）、競争モードは1位を目指す。ツアーでは名前のある8人の相手と順に戦い、勝つとその車が手に入る。車ははじめ8台、全部で16台、難易度3つ。相手には耐久力があり、壁や障害物や通行車に当てて削る。面ごとに分岐と曲があり、パトカーも追ってくる。始める前にかけ算が1問出る |
| [丘の上遊園地](https://kotaroyatabe0235.github.io/games/yuenchi/) | 遊園地の経営。道を敷き、乗り物16種類・店15種類・飾り24種類を建てて、お客さんを喜ばせる。コースターのレールは自分で敷けて、乗ってみることもできる。値段・塩加減・従業員・研究を決め、3年ゲームと10年ゲームがあり、毎月の決算、1年ごとの中間決算、おしまいの最終評価（S から E）がある。中断すると、3年と10年を1つずつ残して再開できる |
| [各駅停車](https://kotaroyatabe0235.github.io/games/densha/) | 電車の運転。山手線の秋葉原から東京まで、3つの駅に停まる。加速とブレーキの段を動かし、停止位置・時刻・ていねいさ・安全で駅ごとに点がつく。合格なら次の駅へ続き、終点で全区間を S から E で評価する。信号と制限速度がある。視点は運転席・うしろ・よこ・ホームの4つ、難しさ3つ、時間と天気を選べる |
| [解体屋](https://kotaroyatabe0235.github.io/games/kaitai/) | 現実のタスクを片づけるためのゲーム。タスクを書くとビルが建ち、種類で形、難しさで材料、制限時間で高さが変わる。中身を分けると階の塊になる。25分集中して5分休む時計で進め、終わらせると壊せる。期限が近づくとビルに異変が起きる。作業と休憩の時刻が記録に残る。タスクと記録はブラウザの中だけに置き、どこにも送らない |
| [見てればわかるSAA](https://kotaroyatabe0235.github.io/games/saa/) | AWS認定 SAA-C03 の範囲を、小さなお店の町のアニメで見る。1本1分くらいで全146本、問題2問つき。パズル、問題演習、忘れたころに戻る単語帳もある |

## 作り

- ディレクトリ1つが1本。`index.html` を直接直せる（ビルドは要らない）
- 「星が落ちる前に」の描画は [three.js](https://threejs.org/) r128（MIT License、CDN から読み込む）
- 「星が落ちる前に」の機体・街・海・音はすべてコードで作っている
- 「湾岸スプリント」は three.js r170（MIT License、`wangan/three.min.js`）で描く。コースの線、海岸線、沿道の道の並びは © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)（ODbL）、建物の形と高さは OpenStreetMap と国土交通省 [PLATEAU](https://www.mlit.go.jp/plateau/) のデータを、海岸線の一部は国土地理院の[標高タイル](https://maps.gsi.go.jp/development/ichiran.html)を加工した。走りやすさのために形を変えてあり、データの薄い所には架空の建物を足している。車は架空のもので、曲と車の音はコードで作った。`wangan/index.html` は部品から組み立てたもの
- 「壊走」も three.js r170（`kaisou/three.min.js`）で描く。コース・景色・曲・効果音はコードで作った架空のもの。車の形とエンジン音は「湾岸スプリント」と同じ
- 「丘の上遊園地」も three.js r170（`yuenchi/three.min.js`）で描く。乗り物・店・お客さん・曲と音はコードで作っている。表紙と決算の絵は FLUX.2 klein で描いた
- 「各駅停車」も three.js r170（`densha/three.min.js`）で描く。線路・道路・川の形は © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)（ODbL）、建物の場所と高さは国土交通省 [PLATEAU](https://www.mlit.go.jp/plateau/) のデータを加工した。近くの建物は形を簡単に作り直してあり、窓や壁、駅、電車、音はコードで作っている。実際の時刻表や信号とは違う。鉄道会社とは関係ない
- 「解体屋」も three.js r170（`kaitai/three.min.js`）で描く。街・ビル・壊れ方・音はコードで作っている
- 空の絵、大佐の絵、見張り台と村人の絵、「湾岸スプリント」の空・路面・看板・アイコン、トップページの絵とアイコンは、画像生成モデル [Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo)（Apache License 2.0）で描いた。登場人物と出来事は架空のもの
- 「星が落ちる前に」は、以前「四機編隊」という題名だった。`yonki/` は新しい場所へ送るだけのページ
- 「見てればわかるSAA」は個人が作った勉強用のもので、AWS の公式のものではない。動く絵はコードで描き、挿絵・背景・依頼人の絵は画像生成モデル [FLUX.2 klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B)（Apache License 2.0）で描いた。声はブラウザの読み上げを使う。中身は2026年12月に公式の資料で確かめた。問題はすべて自作
- 「五つの灯」の絵も FLUX.2 klein 4B で描いた。描画（WebGL）と音はコードで作っている
- 「うちに隕石」の体の読み取りは [MediaPipe](https://github.com/google-ai-edge/mediapipe) Tasks Vision と Pose Landmarker（Apache License 2.0、`inseki/mediapipe-license.txt`）。使用記録を送る処理は止めてある（`vision_bundle.mjs` に手を加えた）。カメラの映像は端末の中だけで読み取り、保存も送信もしない
- 記録と設定はブラウザの中だけに残り、どこにも送らない。例外は「脳トレ」の通知で、自分で用意した送り元のリンクを貼ったときだけ、記録と通知の宛先をそこへ送る（送り元のプログラムは、ここには含まない）
- 「脳トレ」の「見る」は、処理速度の練習の研究（[Wolinsky ほか 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3641082/)）の課題をもとに作り直したもの。効き目を保証するものではない
