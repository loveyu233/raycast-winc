# Winc 最近项目

[English](README.md)

在 macOS 的 [Raycast](https://www.raycast.com/) 中搜索 [Winc](https://winc.si/) 最近打开的项目。
可以给项目起一个好记的备注名，查看 Git 状态，回车直接打开目录。这是独立的社区扩展。

## 安装

先安装 Winc 和 Raycast，启动 Raycast，并在 Winc 里打开至少一个本地文件夹。
从源码安装需要 Node.js 26、npm 和 Git。

```sh
git clone https://github.com/loveyu233/raycast-winc.git
cd raycast-winc
npm ci
npm run dev
```

在 Raycast 里输入 `winc search`，确认出现 Winc 的 **Search Recent Projects**。
此时可以在终端按 Ctrl+C 停止监听，命令仍可使用。
修改代码后执行 `npm run install:local` 更新本机扩展。

## 使用

| 操作                         | 快捷键          |
| ---------------------------- | --------------- |
| 选择项目并用 Winc 打开       | ↑ / ↓，然后回车 |
| 添加或编辑备注               | ⌘ E             |
| 保存备注，留空保存可恢复原名 | ⌘ 回车          |
| 取消编辑                     | Esc             |
| 查看操作菜单                 | ⌘ K             |

例如，给 `shop/api` 添加备注“结算服务”，之后搜索“结算服务”、`api` 或完整路径都能找到它。
副标题只显示最后两层目录，悬停可查看完整路径。添加备注不会重命名文件夹。

## Git 状态

每次打开列表时，扩展会在后台读取本地 Git 状态。

- 绿色勾表示工作区干净。分离 HEAD 时显示短提交号。
- 橙色数字表示改动项数，包括已暂存、未暂存和未跟踪的条目。未跟踪的整个目录可能计为一项。
- 红色数字表示冲突项数，悬停可查看总改动数。
- `↑2 ↓1` 表示相对本地记录的上游分支领先两个提交、落后一个提交。扩展不会执行 `git fetch`。

普通目录不显示 Git 信息。扩展先通过 `xcode-select -p` 确认开发者工具目录，再直接使用其中的 Git，最多同时检查四个项目。
如果 Git 不可用、读取失败或耗时超过四秒，该项目不显示 Git 信息，仍可正常打开。

## 数据与隐私

扩展只读加载 `~/Library/Application Support/winc/state.json` 中的 `recent` 数组，
保留原顺序，跳过重复路径和无法访问的目录。打开项目后，Winc 自行更新最近记录。

备注按绝对路径保存在 Raycast 的 LocalStorage 中，移动目录后需要重新设置。
扩展没有统计或上传服务。分享截图或错误提示前，请遮盖私人路径、备注和分支名。

读取失败时，选择「重试」或按 `⌘ R` 即可重新加载。
列表为空时，先用 Winc 打开本地文件夹，再重新运行命令。
Winc 的内部文件格式可能随版本变化，读取逻辑见 [src/projects.ts](src/projects.ts)。
已在 macOS 上使用 Winc 0.4.0 和 Raycast 2.18.1 验证。

## 开发和打包

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run bundle
```

构建结果位于 `dist/`，安装包为 `winc.rayext`。这两项均不提交到 Git。
请使用 `npm run bundle` 打包，避免将构建机器的个人目录写入源码映射。
[扩展图标](artwork/winc.svg) 为本项目独立绘制。

## 开源许可

本项目的原创代码和图标可任选 [0BSD](LICENSE) 或 [MIT](LICENSE-MIT) 许可使用。
Raycast 扩展清单使用 MIT。第三方依赖沿用各自的许可。
