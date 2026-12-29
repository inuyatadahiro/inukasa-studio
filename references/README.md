# 收藏卡镭射技术参考

仅用于独立研发参考，不属于网站生产构建；不要在 public/ 或 src/ 中直接引用该项目的文件，不运行其采集脚本。

- 上游： [simeydotme/pokemon-cards-css](https://github.com/simeydotme/pokemon-cards-css)
- 固定版本： [acb1197633e749a1fba4412231db2f6581586d00](https://github.com/simeydotme/pokemon-cards-css/commit/acb1197633e749a1fba4412231db2f6581586d00)
- 许可：上游 [GPL-3.0 LICENSE](https://github.com/simeydotme/pokemon-cards-css/blob/acb1197633e749a1fba4412231db2f6581586d00/LICENSE)。上游 README 单独列出了部分第三方纹理来源，不假定代码许可证覆盖第三方图像、素材或商标。
- 仅作为 Git 子模块保存完整上游引用；未复制第三方示例素材到犬笠生产代码。后续直接改用上游实现时，先确定适用许可证义务和发布范围；如果需要独立许可，则独立实现同类技术而不复制受许可代码。

## 获取

```sh
git switch reference/card-holo-css
git submodule update --init --depth 1 references/pokemon-cards-css
```

## 重点阅读

- `src/lib/components/Card.svelte`：指针位置、弹簧反馈、倾斜、光斑、背景移动、帧同步。
- `public/css/cards/base.css`：shine、glare、mask 层与基础材质隔离。
- `public/css/cards/v-star.css`：独立遮罩、斜向梯度与混合模式。
- `public/css/cards/regular-holo.css`、`reverse-holo.css`、`rainbow-holo.css`、`secret-rare.css`：不同表面处理与局部镭射。
- `public/img/`：上游素材参考；犬笠使用自身授权纹理、材质遮罩与卡面。

生产目标：插画、纸面、属性框饰、药丸铭牌、金属边、镭射和高光分层；有选择地产生材质叠加，不将整张卡覆盖成统一彩色。真正使用法线贴图的方案需另行实现和验证，上游主要采用 CSS 渐变、纹理、遮罩、混合与交互反馈，并非完整 3D 法线渲染器。移动端测试离屏暂停、手势、性能和减少动态效果选项。
