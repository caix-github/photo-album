# 光影相册 · 微信小程序模板

一个可直接运行的**原生微信小程序相册模板**：深色沉浸式界面，双列瀑布流，支持图片与视频混合展示、分类整理与多条件筛选。

## 功能一览

| 模块 | 能力 |
| --- | --- |
| 相册首页 | 双列瀑布流（自动按高度分配列）、视频时长角标、分类色标、统计面板、骨架屏 / 空态 / 错误态三态 |
| 分类整理 | 横向分类胶囊 + 计数、分类管理页（新建 / 删除 / 图标 / 配色）、未分类自动归集 |
| 筛选 | 类型筛选（全部 / 照片 / 视频）、分类筛选、时间排序（最新 / 最早）、关键词搜索（标题 / 备注 / 地点 / 分类名），筛选面板实时显示命中数量 |
| 预览 | 全屏 swiper 左右滑动、视频内嵌播放、点按隐藏界面、详情抽屉（地点 / 时间 / 尺寸 / 时长 / 大小） |
| 编辑 | 新增 / 编辑媒体、从相册选照片或视频、自动读取宽高与时长、标题 / 分类 / 地点 / 备注、新建分类 |
| 布局切换 | 瀑布流（2 列）与宫格（3 列）一键切换，偏好本地记忆 |
| 数据 | 本地存储（`wx.setStorageSync`），首次启动自动写入示例数据，支持恢复示例与清空 |

## 目录结构

```text
photo-album/
├── app.js                    # 启动时初始化示例数据
├── app.json                  # 页面注册、深色导航栏
├── app.wxss                  # 主题变量、骨架动画、通用工具类
├── project.config.json
├── sitemap.json
├── utils/
│   ├── album-store.js        # 数据层：媒体 / 分类 / 设置的增删改查
│   └── format.js             # 时间、时长、文件大小格式化
└── pages/
    ├── index/                # 首页：瀑布流 + 分类 + 筛选
    ├── viewer/               # 全屏预览：图片 / 视频 / 详情
    ├── edit/                 # 新增与编辑媒体
    └── category/             # 分类管理与数据管理
```

## 运行方式

1. 用微信开发者工具「导入项目」，目录选择 `photo-album/`。
2. AppID 可先用测试号（`project.config.json` 中为 `touristappid`）。
3. 若示例图片/视频不显示，请在开发者工具中勾选 **详情 → 本地设置 → 不校验合法域名**（`project.config.json` 已预设 `urlCheck: false`）。
4. 编译后即为完整示例相册。

## 数据层说明

`utils/album-store.js` 是唯一的数据出入口，页面只调用它，不直接操作存储：

```js
store.getMediaList()                  // 全部媒体
store.getCategories()                 // 全部分类
store.createMedia(payload)            // 新增，返回 { data, error }
store.updateMedia(id, patch)          // 编辑，返回 { data, error }
store.removeMedia(id)                 // 删除，返回 { data, error }
store.addCategory({ name, icon, color })
store.removeCategory(id)              // 删除分类，其下媒体自动变为未分类
store.decorateMedia(item, categoryMap)// 补充展示字段（角标文案、日期、比例等）
```

错误码：`INVALID_PAYLOAD` / `INVALID_ID` / `NOT_FOUND_OR_FORBIDDEN` / `DUPLICATE_NAME` / `CLIENT_EXCEPTION`。

方法签名与云端数据访问对象保持一致，**后续迁移到云开发时只需替换该文件的数据来源，页面代码无需改动**。

## 接入你自己的内容

- **换示例图**：修改 `utils/album-store.js` 中的 `SEED_MEDIA`，或直接在小程序里点「＋」添加本地照片。
- **接后端**：把 `getMediaList` / `getCategories` 改为 `wx.request` 或云函数调用，保持返回结构不变即可。
- **改主题**：`app.wxss` 顶部的 CSS 变量（`--accent` 主色、`--surface` 卡片底色等）统一控制配色。
- **视频**：`wx.chooseMedia` 限制 60 秒，如需更长请调整 `pages/edit/edit.js` 的 `MAX_VIDEO_DURATION`，并在 `app.json` 中补充所需权限说明。

## 注意事项

- 本地选择的照片/视频路径为临时文件路径，小程序重启后可能失效。正式使用时请将文件上传到云存储或自有服务器，再保存网络地址。
- 保存图片到手机相册需要 `scope.writePhotosAlbum` 授权，首次会弹窗询问。
- 示例媒体来自 `picsum.photos` 与 `media.w3.org` 的公开测试资源，仅用于演示。
