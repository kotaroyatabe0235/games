# games

ブラウザで遊べる3Dゲームの置き場。スマホでもパソコンでも動く。

遊ぶ場所：https://kotaroyatabe0235.github.io/games/

| ゲーム | 中身 |
| --- | --- |
| [星が落ちる前に](https://kotaroyatabe0235.github.io/games/hoshi/) | 全4話の空戦。国境のスクランブルから、落ちてくる宇宙ステーションまで。出撃前に武装と機体の調整を選ぶ |
| [迎撃高度](https://kotaroyatabe0235.github.io/games/geigeki/) | 奥へ飛び続けるシューティング。1分しのぐと巨大な母艦が降りてくる |

## 作り

- ディレクトリ1つが1本。`index.html` を直接直せる（ビルドは要らない）
- 描画は [three.js](https://threejs.org/) r128（MIT License、CDN から読み込む）
- 機体・街・海・音はすべてコードで作っている
- 空の絵、大佐の絵、トップページの絵とアイコンは、画像生成モデル [Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo)（Apache License 2.0）で描いた。登場人物と出来事は架空のもの
- 「星が落ちる前に」は、以前「四機編隊」という題名だった。`yonki/` は新しい場所へ送るだけのページ
- 記録と設定はブラウザの中だけに残り、どこにも送らない
