# CET Presentation PPT Skill

[English](README.en.md) · 中文

> ***Better call Saul.***

一个开源技能（skill），**Claude Code 和 Codex 都能用**：帮学生把英语课堂演讲从**选题分工 → 找资料核事实 → 写讲稿 → 做 PPT → 出提词卡**一条龙做完。

- 每位讲者一份**设计好的 PPT**：同组同一风格，但每人版式不同，看得出是一组、又不是复制粘贴。
- 每位讲者一份 **Word**：左栏提示卡，右栏英文讲稿，每段下面附中文意思；另有发音、可能被问的问题、参考文献。
- 全组一份**总结 Word**：分工与时长、结构、用到的事实、来源年份、APA 提醒、图片署名。
- 内置检查：时长（145 词/分）、正文引用 ↔ 参考文献是否对得上、APA 7 小错、来源是否够新、图片是否有署名、每页照片是否和这页讲稿对得上、文字是否放得下。
- 照片来自 Wikimedia Commons，自动记录作者和许可，署名自动印在每页底部。除参考文献页外**每页都有照片**：每人准备约 9 张，没指定位置的照片会自动补进空着的照片位，不重复。
- **14 种风格**，每种都有 4 套版式，照片一律彩色。

> **注意**：生成的内容只是初稿，需要你自己检查、修改、打磨。本项目不对你的考试和成绩负责，详见[免责声明](#免责声明)。

![十四种风格的封面](docs/gallery/overview.jpg)

## 这些要求已经全部内置

下面这些规矩来自真实的课堂演讲准备过程：老师的结构要求、同学和讲者被打回来的反馈、做 PPT 时踩过的坑。它们都写进了技能的工作流程和检查里，**不用每次再交代一遍**。

**分工和资料**
- 每位讲者一个不重复的角度，全组围绕同一个问题。
- 只用近几年的来源（尽量 5 年内），每条来源标出年份。
- 每个数字、引语、日期都打开原文核对；查不到的就不写，**绝不编造**。

**讲稿**
- 用词简单、句子短；不向观众提问、不搞互动。
- 每人一句口号、一个自己的新想法。
- 按老师常用的结构写：背景与问题 → 方案与好处（"That brings me to…"）→ 挑战（"It is important to note…" / "Critics argue…" 加回应 / 最大障碍）→ 结论（"…its ultimate success will depend on…"）。
- 按 145 词/分 计时，2–3 分钟约 400 词；超时只提醒，**不擅自删内容**。

**APA 7**
- 正文引用用正体；括号里用 "&"，句子里用 "and"；三位及以上作者用 "et al."。
- 参考文献按首字母排序、悬挂缩进；期刊名和卷号、报告 / 网页 / 新闻稿的标题用斜体。

**PPT**
- 设计师水准，用真实照片，**照片一律彩色**（黑白照片投影出来发灰，不适合演讲）。
- 幻灯片只放关键词、数字和图片，**不放讲稿原句**。
- 每页角标写讲者名字；页序最后是 References → Thank you。
- 多人演讲：**同一风格，每人版式不同**。给同一个人做下一组演讲时换一种风格。
- 标题和标签的字号**不小于**它下面的内容；文字不重叠、不溢出（自动检查，再渲染出图逐页复查）。
- **PPT 和讲稿对得上**：每页照片拍的就是这页讲稿在讲的地方或事物；稿子还没讲到的地方不会提前出现在照片里（自动检查，再逐页复查）。

**Word**
- 每人一份：左栏提示卡，右栏英文讲稿，每段下附中文意思，还有发音和可能被问的问题。
- 全组再出一份总结。

**隐私**
- 页面上没有任何水印、工具名或链接，详见下面「隐私」。

## 14 种风格

| | 风格 | 样子 | 配色可换 |
|---|---|---|---|
| F | 报纸 `broadsheet` | 报头、双线、衬线大标题、数据侧栏（默认） | ✓ |
| B | 实验台卡片 `lab` | 六边形网格、圆角白卡片、培养皿式数字 | ✓ |
| C | 杂志 `editorial` | 暖白底、大衬线标题、细线、斜体图注 | ✓ |
| D | 瑞士网格 `swiss` | 粗黑体、一块色面、超大数字 | ✓ |
| E | 蓝图 `blueprint` | 深蓝网格纸、白色线稿、青色打字机标注 | |
| G | 孔版印刷 `riso` | 粉 + 蓝双色错版、偏移色块、圆形贴纸 | |
| H | 便当格 `bento` | 大小不一的圆角格子，一格一个要点 | ✓ |
| I | 美术馆 `gallery` | 照片装框挂在暖白墙上、展签、大量留白 | ✓ |
| J | 电影感 `cinema` | 深色画面、上下黑边、琥珀色点缀、字幕式口号 | ✓ |
| K | 柔光玻璃 `glass` | 柔和渐变底、磨砂玻璃卡片、大圆角照片 | ✓ |
| L | 漫画波普 `comic` | 粗黑描边、硬投影、对话气泡、网点（活泼） | |
| M | 包豪斯 `bauhaus` | 红黄蓝圆 / 方 / 三角，数字放在几何形里 | |
| N | 和纸极简 `zen` | 和纸纹理、朱红印章、竖排标签、细线留白 | |
| O | 数据年报 `report` | 藏青 + 金线、衬线大数字、圆点图 | |

「配色可换」的风格有 4 套配色（green / ocean / clay / plum），其余风格的颜色是固定的。每类页面有 4 种版式。跟 Claude / Codex 说「用 E 风格」或「用蓝图风格」就行。完整样张见 [docs/gallery](docs/gallery)。

## 安装

先装 [Node.js](https://nodejs.org) 18 以上。

### Claude Code

**方法一：插件市场**

```
/plugin marketplace add 56107263/cet-presentation-ppt-skill
/plugin install cet-presentation-ppt-skill@cet-presentation-ppt-skill
```

**方法二：手动**：把仓库里的 `skills/cet-presentation-ppt` 文件夹复制到 `~/.claude/skills/`。

### Codex

**方法一：让 Codex 自己装**。在 Codex 里输入：

```
$skill-installer 安装 https://github.com/56107263/cet-presentation-ppt-skill/tree/main/skills/cet-presentation-ppt
```

Codex 会请求联网权限，同意即可。装好后**重启 Codex**。

**方法二：手动**：把 `skills/cet-presentation-ppt` 文件夹复制到 `~/.codex/skills/`（新版 Codex 也认 `~/.agents/skills/`），然后重启 Codex。

Windows（PowerShell）：

```powershell
git clone https://github.com/56107263/cet-presentation-ppt-skill; Copy-Item -Recurse cet-presentation-ppt-skill\skills\cet-presentation-ppt "$HOME\.codex\skills\"
```

macOS：

```bash
git clone https://github.com/56107263/cet-presentation-ppt-skill && cp -R cet-presentation-ppt-skill/skills/cet-presentation-ppt ~/.codex/skills/
```

### 装一次依赖（两边都一样）

```
cd <skill 文件夹>/engine
npm install
node bin/cetppt.js doctor
```

第一次用时 Claude / Codex 也会自己跑这一步。

**预览图直接用微软 PowerPoint 和 Word 渲染**：电脑上装了 Office 就行，不用再装别的。只生成 PPT 和 Word 连 Office 都不需要。**Windows 和 macOS 都能用**，用到的字体（Georgia、Arial、Cambria、Calibri 等）两边都有。

## 怎么用

### 在 Claude Code 里

直接说，比如：

> 我们 3 个人做一个小组演讲，题目是 "Should cities ban cars from the centre?"，每人 2–3 分钟。帮我们分工、找资料、写讲稿、做 PPT。

### 在 Codex 里

一样直接说，Codex 会自动用上这个技能。想明确指定，就在开头加 `$cet-presentation-ppt`：

> $cet-presentation-ppt 我们 3 个人做小组演讲，题目是 "Should cities ban cars from the centre?"，每人 2–3 分钟，用 K 柔光玻璃风格。

Codex 默认在沙盒里运行。**装依赖、下载照片、查资料要联网，渲染预览要打开 PowerPoint / Word**，Codex 请求权限时点同意即可。

### 它会做什么

1. 问清题目原文、人数和每人时长。
2. 给每人分一个不重复的角度。
3. 查最近几年的资料并逐条核对。
4. 写 `content.js`（全部内容都在这一个文件里）。
5. 生成 PPT 和 Word。
6. 用 PowerPoint 渲染出图，逐页检查，有问题就改，直到没有问题。

也可以自己用命令行：

```
node bin/cetppt.js new my-talk          # 新建（带注释的模板）
node bin/cetppt.js all my-talk          # 生成 PPT + Word + 检查
node bin/cetppt.js render my-talk       # 预览图（PowerPoint / Word）
node bin/cetppt.js build my-talk --style zen   # 换风格
```

完整示例在仓库的 [examples/four-day-week](examples/four-day-week)（虚构讲者 Alex，6 条真实来源）。技能文件夹里也带了同一份内容（`references/example-content.js`，不含照片），所以 Codex 装好后同样能参考。

## 学术诚信

这是帮你**准备自己的演讲**的工具，不是代写服务：

- 使用前请看清你所在课程和学校对 AI 工具的规定，需要时如实说明你用了它。
- 讲的内容要你自己理解、自己能回答问题。Word 里的中文意思和 Q&A 就是为这个准备的。
- 所有事实都要能找到出处。工具会帮你核对，但最终责任在你。

## 免责声明

- 这个 skill 只是辅助工具，帮你搭框架、找资料、做版式。它生成的讲稿、PPT 和 Word 都是**初稿**，不是标准答案。
- 每个人的题目、想法、课程要求和老师的评分标准都不一样。请把内容改成你自己的观点和说话方式，再自己打磨、排练。
- AI 会出错。事实、数据、引用、参考文献格式、照片说明都可能有误，网页内容也可能更新。用之前请自己逐条核对。
- 本项目按“现状”提供。作者和贡献者**不对你的考试、作业、成绩或任何学术后果负责**，也不对使用生成内容造成的任何损失负责。使用本项目，即表示你同意最终责任由你自己承担。

## 隐私

- **看不到水印**：幻灯片和 Word 上不印任何工具名、链接或 logo。只有文件属性（「文件 → 信息」）里的作者一栏写着 "Better call Saul"，其他属性留空，不会带上你电脑的用户名。每页底部的小字只有照片署名（照片许可要求的，用自己的照片就没有）。
- `cetppt scrub` 会清掉照片 EXIF/GPS 和 Office 文件里的作者信息。
- 仓库自带提交前隐私扫描（`scripts/privacy-scan.js`）。贡献代码前可以开启：`git config core.hooksPath .githooks`

## ☕ 支持一下

本项目免费、开源，所有功能对所有人都一样。如果它帮你省了时间，可以请作者喝杯奶茶。打赏完全自愿，不会解锁任何东西。

- 爱发电：https://afdian.com/a/cetppt

## 许可

代码：MIT（见 [LICENSE](LICENSE)）。示例照片和第三方组件的许可见 [NOTICE.md](NOTICE.md)。
