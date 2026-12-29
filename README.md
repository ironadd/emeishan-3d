# 峨眉山 · 金顶 ｜ Mount Emei

[进入网页版](https://ironadd.github.io/emeishan-3d/)　·　[下载 Blender 工程与 GLB](https://github.com/ironadd/emeishan-3d/releases/latest/download/emeishan-3d-models.zip)　·　[发行记录](https://github.com/ironadd/emeishan-3d/releases)　·　[同系列 · 长白山天池](https://github.com/ironadd/changbaishan-3d)

从石象之间走上朝拜大道，绕过十方普贤像，在华藏寺前看金瓦、檐角和斗拱，最后沿石栏到摄身崖望云海。徒步路线约 268 米。

[![峨眉山 · 金顶 · Blender Cycles 实渲](docs/preview.jpg)](https://ironadd.github.io/emeishan-3d/)

*上图为下载工程的静帧。浏览器使用 Three.js 实时渲染，有独立的云层、水汽与光照效果。*

## 六个取景点

[金顶](https://ironadd.github.io/emeishan-3d/#jinding)　·　[十方普贤](https://ironadd.github.io/emeishan-3d/#puxian)　·　[华藏寺金殿](https://ironadd.github.io/emeishan-3d/#huazang)　·　[朝拜大道](https://ironadd.github.io/emeishan-3d/#pilgrimage)　·　[莲台](https://ironadd.github.io/emeishan-3d/#lotus)　·　[摄身崖](https://ironadd.github.io/emeishan-3d/#terrace)

- 拖动旋转，滚轮或双指缩放。用左右方向键切换机位，按 `H` 隐藏或恢复界面。
- 选择「巡游」依次飞往各景点，拖动可中断。复制当前地址可分享机位。
- 选择「徒步」沿固定路线前进。按住 `W` 或 `S` 前后走，`Shift` 加速，拖动环顾，`Esc` 退出。手机可长按屏幕上的箭头。
- 右上角可切换日出、晴昼和晚霞，调整云量，开关山地积雪。浏览器需支持 WebGL 2。设备较慢时可关闭高清画质和动态效果。

## 地貌与模型

在线场景覆盖约 36.9 × 36.9 千米。以 [Copernicus DEM GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) 约 30 米间距的数字表面模型为基础，投影到局部平面。地表网格在近景加密，岩石、植被与阴影由程序生成。数据按 24 米间距重采样，近景细分只用于表现细节，原始测量精度没有提高。

金像按约 48 米总高塑造，朝拜大道按约 108 米长、18 米宽布置，两侧各十尊石象。金像五官和冠饰、寺庙格局、石阶、平台、崖壁和林木均为近似重建。

金像和朝拜大道的尺度参考[新华社关于金顶落成的报道](https://news.sina.cn/sa/2006-05-23/detail-ikkntiam7104063.d.html)。造型参考[普贤像](https://commons.wikimedia.org/wiki/File:Puxian.jpg)和[华藏寺建筑](https://commons.wikimedia.org/wiki/File:峨眉山金顶之华藏寺与金顶大殿.jpg)的公开照片。场景未使用这些照片作为贴图。

本项目由 AI 辅助编程与建模。取景点海拔为场景估算值，仅供视觉游览和创作。请勿用于导航、测绘或边界认定。

## 下载与编辑

解压发行包，直接用 Blender 5.3 打开 `emeishan-3d.blend`，按数字键盘 0 进入相机视图，F12 渲染。也可将 `emeishan-3d.glb` 导入兼容 glTF 2.0 的软件，内含六个预设相机。每个单位代表一米，GLB 中 +X 朝东、+Y 朝上、−Z 朝北，原点高程取 3,077 米。

GLB 导出中心约 2.05 千米见方的近景及标准材质，约 74.4 万个三角面。Blender 工程另配灯光、天空与远景山体。下载模型为静态版，动态天气、粒子与交互逻辑保留在网页版中。

## 本地运行与重新生成

使用 Node.js 20.19+ 或 22.12+。常规运行只需要仓库已有的资源。

```sh
npm ci
npm run dev
```

`npm test` 检查地形、网格索引、步行净空及横竖屏机位间的路径。`npm run build` 先运行测试，再将可部署的网页写入 `dist/`。

```sh
npm run export
blender -b --factory-startup -P tools/blender_scene.py -- --glb exports/emeishan-3d.glb
```

输出位于 `exports/`。生成题字需要本地中文字体。重新构建地形和程序纹理时需 Python 3、NumPy、SciPy 和 Pillow。高程脚本从 [AWS Open Data](https://registry.opendata.aws/copernicus-dem/) 下载所需的公开原始瓦片并缓存。

```sh
python -m pip install numpy scipy pillow
python tools/terrain.py
python tools/shade.py
python tools/stone.py
```

## 许可与署名

原创代码、程序生成的原创造型和纹理采用 [MIT](LICENSE)。Three.js 的许可见 [THREE-LICENSE.txt](public/THREE-LICENSE.txt)。

高程数据、由其派生的山体和山影仍适用 [Copernicus 原许可与署名要求](public/DATA.txt)。转发包含地形的网页、GLB 或 Blender 工程时，请同时保留许可、署名和免责声明。完整数据条款见 [Copernicus DEM GLO-30 许可原文](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf)。

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.
