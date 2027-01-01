# 星识 · Knowledge Cosmos

[在线体验星识 ↗](https://goodman2xxhhyy.github.io/-Knowledge-Cosmos/)

在三维星图中探索高等数学。选一颗星球阅读概念，或跟着一艘失去速度信号的探测器，亲手试一试导数和积分。

![知识星图](docs/stars.png)

## 体验 V0.2

用支持 WebGL 的浏览器打开根目录的 `index.html`，无需安装依赖。点击顶部「探索任务 · 失联的探测器」。

1. 缩短两次测量的时间间隔，看割线如何趋近切线。
2. 根据速度重建前 5 秒的路程，观察左端点近似的误差如何随分段数变化。

![飞行实验](docs/flight.png)

拖动旋转，滚轮缩放，单击查看，双击跟随。空格暂停，按 `/` 搜索，按 Esc 返回。点击眼睛图标进入观星模式。

星图包含 12 章、73 个节点。第二章包含推导与练习，其余章节以概念速览为主。当前版本有两个互动实验。星体的大小与轨道用于表达知识关系，飞行使用简化的直线运动模型。

笔记和进度仅存于本机浏览器。不同设备、文件路径或网站地址之间不会自动同步。

## 修改与构建

- `src/data.js` 包含章节内容与知识关系。
- `src/template.html` 控制页面结构和样式。
- `src/main.js`、`src/scene.js` 和 `src/end.js` 负责星图、场景渲染与交互。
- `src/lesson.js` 负责飞行实验和图表。
- `src/maps.js` 内含程序生成的纹理。如需重新生成，在安装 NumPy、SciPy、Pillow 后，从根目录运行 `python src/maps.py`。

修改源码后，在项目根目录运行 `node build.cjs`，再打开生成的 `index.html`。构建无需 npm 安装。发布时一并提交更新后的入口文件。

## GitHub Pages

将仓库默认分支的根目录设为发布源。详见 [GitHub Pages 发布源配置](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 第三方组件

项目内置 Three.js r160，许可见 [Three.js MIT 许可](vendor/three-LICENSE.txt)。该许可适用于 Three.js。本项目其余部分暂未指定开源许可证。

## Copyright

Copyright © 2027 goodman2xxhhyy. All rights reserved.

No permission is granted to reproduce, modify, redistribute or commercially exploit the original content of this project without prior authorization, except as permitted by applicable law or GitHub's Terms of Service.

Third-party components retain their respective licenses.
