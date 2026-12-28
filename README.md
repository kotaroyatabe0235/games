# games

ブラウザで遊べる3Dゲームの試作置き場。スマホでもパソコンでも動く。

遊ぶ場所：https://kotaroyatabe0235.github.io/games/

| ゲーム | 中身 |
| --- | --- |
| [四機編隊](https://kotaroyatabe0235.github.io/games/yonki/) | 街の上を自由に飛ぶ空戦。僚機3機と、敵の戦闘機8機を落とす |
| [迎撃高度](https://kotaroyatabe0235.github.io/games/geigeki/) | 奥へ飛び続けるシューティング。1分しのぐと巨大な母艦が降りてくる |

## 作り

- ディレクトリ1つが1本。`index.html` を直接直せる（ビルドは要らない）
- 描画は [three.js](https://threejs.org/) r128（MIT License、CDN から読み込む）
- 機体・街・音はすべてコードで作っている
- 「四機編隊」の空の絵（`yonki/sora.jpg`）は、画像生成モデル [Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo)（Apache License 2.0）で描いた
- 記録と設定はブラウザの中だけに残り、どこにも送らない
