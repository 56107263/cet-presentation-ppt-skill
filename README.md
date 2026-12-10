# CET Presentation PPT Skill

[English](README.en.md) · 中文

一个给 Claude 用的开源技能（skill）：帮学生把英语课堂演讲从**选题分工 → 找资料核事实 → 写讲稿 → 做 PPT → 出提词卡**一条龙做完。

- 每位讲者一份**设计好的 PPT**：同组同一风格，但每人版式不同，看得出是一组、又不是复制粘贴。
- 每位讲者一份 **Word**：左栏提示卡，右栏英文讲稿，每段下面附中文意思；另有发音、可能被问的问题、参考文献。
- 全组一份**总结 Word**：分工与时长、结构、用到的事实、来源年份、APA 提醒、图片署名。
- 内置检查：时长（145 词/分）、正文引用 ↔ 参考文献是否对得上、APA 7 小错、来源是否够新、图片是否有署名、文字是否放得下。
- 照片来自 Wikimedia Commons，自动记录作者和许可，署名自动印在每页底部。

![四种风格的封面](docs/gallery/overview.jpg)

## 四种风格

| | 风格 | 样子 |
|---|---|---|
| F | 报纸 `broadsheet` | 报头、双线、黑白照片、衬线大标题 |
| B | 实验台卡片 `lab` | 六边形网格、圆角白卡片、培养皿式数字 |
| C | 杂志 `editorial` | 暖白底、大衬线标题、细线、斜体图注 |
| D | 瑞士网格 `swiss` | 粗黑体、一块色面、灰度照片、超大数字 |

每种风格有 4 套配色（green / ocean / clay / plum），每类页面有 4 种版式。完整样张见 [docs/gallery](docs/gallery)。

## 安装

**方法一：Claude Code 插件市场**

```
/plugin marketplace add 56107263/cet-presentation-ppt-skill
/plugin install cet-presentation-ppt-skill@cet-presentation-ppt-skill
```

**方法二：手动**：把 `skills/cet-presentation-ppt` 文件夹复制到 `~/.claude/skills/`。

然后装一次依赖（需要 [Node.js](https://nodejs.org) 18 以上）：

```
cd <skill 文件夹>/engine
npm install
node bin/cetppt.js doctor
```

想看渲染预览（PNG），还需要 [LibreOffice](https://www.libreoffice.org) 和 `pip install pypdfium2 pillow`。只生成 PPT 和 Word 不需要它们。

**Windows 和 macOS 都能用。** 用到的字体（Georgia、Arial、Cambria、Calibri 等）两边都有。

## 怎么用

直接跟 Claude 说，比如：

> 我们 3 个人做一个小组演讲，题目是 "Should cities ban cars from the centre?"，每人 2–3 分钟。帮我们分工、找资料、写讲稿、做 PPT。

Claude 会：
1. 问清题目原文和人数。
2. 给每人分一个不重复的角度。
3. 查最近几年的资料并逐条核对。
4. 写 `content.js`。
5. 生成 PPT 和 Word。
6. 渲染出来反复检查，直到没有问题。

也可以自己用命令行：

```
node bin/cetppt.js new my-talk          # 新建（带注释的模板）
node bin/cetppt.js all my-talk          # 生成 PPT + Word + 检查
node bin/cetppt.js render my-talk       # 预览图
```

完整示例在 [examples/four-day-week](examples/four-day-week)（虚构讲者 Alex，6 条真实来源）。

## 演讲结构（默认）

背景与问题 → 方案（"That brings me to…"）→ 好处与证据 → 挑战（"It is important to note…" / "Critics argue…" + 回应 / 最大障碍）→ 结论（"…its ultimate success will depend on…"）→ References → Thank you。

讲稿规则：用词简单，不和观众互动，每人一句口号、一个自己的新想法。时长约 145 词/分。

## 学术诚信

这是帮你**准备自己的演讲**的工具，不是代写服务：

- 使用前请看清你所在课程和学校对 AI 工具的规定，需要时如实说明你用了它。
- 讲的内容要你自己理解、自己能回答问题。Word 里的中文意思和 Q&A 就是为这个准备的。
- 所有事实都要能找到出处。工具会帮你核对，但最终责任在你。

## 隐私

- **看不到水印**：幻灯片和 Word 上不印任何工具名、链接或 logo。只有文件属性（「文件 → 信息」）里的作者一栏写着 "Better call Saul"，其他属性留空，不会带上你电脑的用户名。每页底部的小字只有照片署名（照片许可要求的，用自己的照片就没有）。
- `cetppt scrub` 会清掉照片 EXIF/GPS 和 Office 文件里的作者信息。
- 仓库自带提交前隐私扫描（`scripts/privacy-scan.js`）。贡献代码前可以开启：`git config core.hooksPath .githooks`

## ☕ 支持一下

本项目免费、开源，所有功能对所有人都一样。如果它帮你省了时间，可以请作者喝杯奶茶。打赏完全自愿，不会解锁任何东西。

- 爱发电：https://afdian.com/a/cetppt

## 许可

代码：MIT（见 [LICENSE](LICENSE)）。示例照片和第三方组件的许可见 [NOTICE.md](NOTICE.md)。
