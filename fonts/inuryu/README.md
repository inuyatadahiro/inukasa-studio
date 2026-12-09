# Inuryu Script（天坛语字体）

正式版字体存档。推送通道只支持文本，TTF 以 base64 文本存放，还原：

```bash
base64 -d InuryuScript-Regular.ttf.base64 > InuryuScript-Regular.ttf
```

## 键位

- 大写键 = 大写形（对首），小写键 = 小写形（对尾，小字坐右下）
- `~` 敬语花头（长尾覆顶） / `^` 自谦花头（小挂饰） / `|` 舶来头（左侧垂挂）
- 舶来语段以 `|` 开头，以 `:`（双点尾 ‥，取自大写 S 的双点）收尾
- `*` ii 大写形 / `+` ii 小写形；`-` kk 大写形（促音） / `_` kk 小写形
- v、x 未设计，留空

## 版本

- v1.0 Claude 定稿全套（49 字形）
- v1.1 Muse 移植 S 双点为 `:` 收尾符
- v1.2 并入 Claude 补画的 y、z（58 字形）
- v1.3 inuya 翻新全套（T 等字形重画），Muse 补回 `:` 双点尾
