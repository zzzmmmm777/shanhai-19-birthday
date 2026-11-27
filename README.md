# 山海有信 · 十九岁生日网站

一个纯静态、零依赖的生日纪念网站，用你们从阜安中学到青岛、泰山、淄博、上海的故事做成的一封数字长信。

## 在线访问

- 网站：[https://zzzmmmm777.github.io/shanhai-19-birthday/](https://zzzmmmm777.github.io/shanhai-19-birthday/)
- GitHub 仓库：[https://github.com/zzzmmmm777/shanhai-19-birthday](https://github.com/zzzmmmm777/shanhai-19-birthday)

如果 `github.io` 在你所在网络无法直接打开，可以使用代理访问，或下载 ZIP 后本地双击 `index.html` 观看。

## 怎么打开

最简单：直接双击 **index.html**。

如果图片或交互显示不正常，在文件夹里打开终端，运行：

```powershell
python -m http.server 8080
```

然后访问 `http://127.0.0.1:8080`。

不需要安装任何依赖，不需要构建。

## 页面里有什么

- **首屏**：十九岁、山高海阔，以及青岛清晨的骑行照
- **序章**：阜安中学的相识、17 & 25、一起回家、周末骑行
- **日常时间线**：从 2023.09.01 到「未完待续」
- **山海相册**：7 张照片，支持点开大图、左右切换、手机滑动
- **足迹地图**：青岛 / 泰山 / 淄博 / 上海，点击坐标切换故事
- **600+ 火花**：600 颗光点组成的抖音火花纪念
- **一封信**：写给十九岁的你
- **许愿蜡烛**：点「吹蜡烛」会有熄灭、烟雾和彩纸动画
- 手机菜单、滚动进度、进入动画、减少动态效果的适配

## 文件结构

```text
19th-birthday/
├─ index.html
├─ README.md
├─ preview.jpg
├─ preview-mobile.jpg
└─ assets/
   ├─ css/style.css
   ├─ js/main.js
   └─ images/
      ├─ 01-singing.jpg     # 一起唱歌
      ├─ 02-sunrise.jpg     # 泰山日出
      ├─ 03-flags.jpg       # 泰山看日出
      ├─ 04-zibo.jpg        # 淄博
      ├─ 05-shanghai.jpg    # 上海碰杯
      ├─ 06-taishan.jpg     # 泰山合照
      └─ 07-cycling.jpg     # 清晨骑车
```

## 想改内容

- **所有文案**都在 `index.html` 里，搜「十九岁」「阜安中学」「600」就能定位。
- **照片**直接替换 `assets/images/` 里的同名文件即可，建议保持竖图/横图比例。
- **照片标题/地点**有两处需要同步：`index.html` 里的相册卡片，以及 `assets/js/main.js` 最上方的 `photos` 数组。
- **地图上的地点文案**在 `assets/js/main.js` 的 `places` 对象中。
- **时间轴的年份和事件**在 `index.html` 的 `timeline` 部分。
- 目前页面没有写具体的生日日期（只写「十九岁」），避免日期猜错；如果要加生日倒计时，把日期告诉我就行。

## 关于时间线的一处处理

原故事里「2023 年进入不同高中」和「2025 年分班（17 班 / 25 班）」在时间上有一点冲突。页面把「不同的高中」处理成了不标年份的「后来」，保留了「仍然保持联系」这件事，避免页面自相矛盾。如果你确认了准确年份，可以直接在 `index.html` 里改掉。

## 部署

整个文件夹可以直接上传到 GitHub Pages、Netlify、Vercel 或任意静态空间。

如果只是发给朋友，打包成 zip 发送即可；照片是私人内容，公开部署前建议确认你和朋友都愿意公开这些照片，必要时可以设置访问密码或只发私人链接。页面已经加了 `noindex`，不希望被搜索引擎收录。

## 兼容性

在最新的 Chrome、Edge、Safari、Firefox 中测试通过；使用原生 `<dialog>`、`IntersectionObserver` 和 CSS 动画，没有使用任何第三方库。
