# Next Chips · 下一步气泡

[English](README.en.md) · [下载安装包](https://github.com/XII012/codexpp-next-chips/releases/latest) · [更新记录](CHANGELOG.md)

在 Codex 输入框上方显示四条可点击的后续建议。点击一条，把它填进空草稿，改好再发送。

![一次散步对话结束后，输入框上方显示路线、时长、雨天去处和穿搭四个建议](assets/preview.png)

## 安装

需要 [Codex++](https://github.com/BigPizzaV3/CodexPlusPlus) 和 Codex 桌面应用。已在 Apple Silicon Mac、Codex++ 2.9.25 上测试。Windows 和 Linux 尚未验证。

1. 打开 Codex++ → 万物皆拓展 → 社区，搜索「下一步气泡」，核对仓库为 `XII012/codexpp-next-chips`。
2. 安装后，在「本地」启用拓展，点击「热重载拓展」。
3. 发一条普通消息，例如「周末去散步，出门前要准备什么？」。等回答结束，在聊天底部查看气泡。

若社区列表还没更新，可从 [Releases](https://github.com/XII012/codexpp-next-chips/releases/latest) 下载 `next-chips-v*.zip`。在 macOS 上解压到 `~/.config/Codex++/user_scripts/next-chips/`，确保该目录直接包含 `codexpp.json` 和 `main.js`，再执行第 2 步。安装无需 Node.js。

## 使用

- 打字时气泡保持显示，清空草稿后可点击。点击只填入文字，不会自动发送。
- 上翻历史时气泡隐藏，回到底部恢复。按 Esc 收起当前建议。
- 想跳过某一轮，可在消息中写「不要建议」。要停用，在「本地」关闭拓展并热重载。

## 工作方式和隐私

这是独立的第三方页面拓展。它会**修改发给当前模型的输入**，在普通聊天请求末尾附加一段简短的中文提示，要求模型在同一次回答中给出四条建议。它读取当前页面渲染的对话，将符合格式的末段替换为按钮。可在 [main.js](main.js) 查看完整提示和解析逻辑。

拓展不单独请求模型，不读取 API Key，也不启动后台服务。原有模型和供应商保持不变。提示和建议会占用 Token，原文可能出现在会话历史、导出文件或其他客户端。请在发送前检查建议文字。

模型可能省略建议或输出格式不符，届时可能没有气泡或出现原始标记。拓展会跳过斜杠命令、带输出结构约束的请求和部分严格格式指令。需要逐字输出时建议先停用。桌面应用更新也可能改变页面结构。

## 本地检查

安装 Node.js 后，在仓库根目录运行 `node --check main.js && node check.cjs`。自检覆盖提示追加与跳过条件、候选解析和滚动判断。交互验证需在桌面应用中进行。

[MIT 许可证](LICENSE)
