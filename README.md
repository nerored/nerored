<div align="center">
  <img src="assets/hero.svg" width="100%" alt="NERO — a working system, not a résumé: neon terminal and neural strawberry">
</div>

<p align="center"><sub>TOOLSMITH · SYSTEMS TINKERER · UTC+8</sub></p>

## `$ whoami`

在 UTC+8 写代码，常用的是 Go、TypeScript、Lua 和 Shell，偶尔碰 C++。大部分时间花在两件事上：把 agent 的工作流理清楚，把编辑器调到不用想就能用。

自己维护一套私有的机器配置：安装脚本、Shell 环境、Neovim 配置都在里面，Lua 文件一百七十多个。Go 的调试链路也接好了，launch、attach、test 三种入口都能在编辑器里起，断点和变量不用离开终端。

做工具的标准很朴素：自己每天在用，哪里卡手就改哪里。界面最好一屏看完，快捷键要好记，输出能直接贴进 issue。演示可以花哨，天天用的部分得安静。

## `$ cat focus.txt`

- Agent 工具链：OmO 的 workflow DAG、子 agent 调度、provider 和模型路由。herdr 里的三栏 DAG studio 就是这条线的可视化。
- 编辑器与 Go 调试：Neovim 配置全用 Lua 写，Delve 接进 DAP，断点、变量、调用栈、单测都在终端里跑完。
- 给别人用的工具：ChildrenCode 把编程课做成能玩的东西，四个岛、64 关，方块和文本两种写法。

## `$ ls ~/projects --featured`

<table>
  <tbody>
    <tr>
      <td width="50%" valign="top">
        <a href="https://github.com/nerored/nero-herdr-dag"><strong>Herdr DAG Studio</strong></a>
        <br />
        <sub>JavaScript · Bun · 终端 UI</sub>
        <br />
        三栏布局的 workflow DAG 可视化，节点和边全程在动，跑在终端里，
        按 60 fps 调。
        <br />
        五套主题，内置演示数据，鼠标和键盘都能操作。
      </td>
      <td width="50%" valign="top">
        <a href="https://github.com/nerored/childrencode"><strong>ChildrenCode</strong></a>
        <br />
        <sub>TypeScript · 纯静态前端 · localStorage</sub>
        <br />
        给小孩学编程的闯关平台，四个原创岛屿，64 个关卡。
        <br />
        先拖方块，再切到 Python 风格的文本；进度存在浏览器本地，没有后端。
      </td>
    </tr>
    <tr>
      <td width="50%" valign="top">
        <a href="https://github.com/nerored/log"><strong>log</strong></a>
        <br />
        <sub>Go · 异步多输出</sub>
        <br />
        Go 的异步日志库，一条日志同时写往多个目的地，不挡调用方。
        <br />
        代码不多，读一遍就能改。
      </td>
      <td width="50%" valign="top">
        <a href="https://github.com/nerored/crystalengine"><strong>crystalengine</strong></a>
        <br />
        <sub>C++ · 2016 · 引擎实验</sub>
        <br />
        2016 年的游戏引擎实验，C++ 写的。
        <br />
        没长成产品，留在仓库里，当那几年的存档。
      </td>
    </tr>
  </tbody>
</table>

## `$ neofetch`

每天真正开着的窗口就这么几个，其余都是配件。

<p align="center"><img src="assets/stack.svg" width="100%" alt="nero's daily-driver stack"></p>

## `$ ./metrics --live`

这些数字由本仓库的 GitHub Actions 每天重算一次，不经过第三方统计服务。

<p align="center"><img src="assets/dashboard.svg" width="100%" alt="GitHub 统计面板：仓库数、关注者、近一年贡献与每月活跃度"></p>

## `$ git log --graph --all`

提交记录摊开看是这样，蛇沿着格子走。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/nerored/nerored/output/github-snake-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/nerored/nerored/output/github-snake.svg" />
  <img alt="Contribution graph snake animation" src="https://raw.githubusercontent.com/nerored/nerored/output/github-snake.svg" width="100%" />
</picture>

## `$ contact`

- GitHub：[nerored](https://github.com/nerored)
- 邮箱：[nero_stellar@icloud.com](mailto:nero_stellar@icloud.com)

想聊 agent 工具链、编辑器与 DX、Go 调试，发邮件就行。带上复现步骤，聊起来更快。

<p align="center"><img src="assets/footer.svg" width="100%" alt="EOF — stay curious. nerored@github"></p>
