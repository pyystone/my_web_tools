# Web 工具集合

一个功能丰富的 Web 开发工具集合，包含多种实用的在线工具，帮助开发者提高工作效率。

## 功能特性

### 🌐 网页相关工具
- **XPath 编写工具**：快速构建和测试 XPath 表达式
  - 支持元素类型选择
  - Class、ID 属性匹配（精确/包含）
  - 文本内容匹配
  - 自定义属性支持
  - 轴操作（父节点、子节点、兄弟节点）

- **Cookie 替换工具**：管理和生成 Cookie 设置代码
  - 手动添加/删除 Cookie
  - 生成 JavaScript 控制台代码
  - 自定义过期时间设置

### 🔧 常规工具
- **时间相关工具**：时间戳转换和日期处理
  - 时间戳与日期互转
  - 支持毫秒和秒级时间戳
  - 生成 JavaScript、Python、Node.js 时间处理代码
  - 实时时间戳显示

- **编码转换工具**：多种编码格式转换
  - URL 编码/解码
  - Base64 编码/解码
  - Unicode 编码/解码
  - 十六进制编码/解码
  - HTML 实体编码/解码

- **JSON 格式化工具**：JSON 处理和分析
  - JSON 格式化和压缩
  - 语法验证和错误提示
  - 数据统计分析
  - JSON 路径查找
  - JSON 转 CSV

- **JWT 解析工具**：JWT Token 处理
  - Header 和 Payload 解析
  - 时间戳自动转换
  - 过期时间检查
  - 签名验证提示（需要服务端支持）

## 项目结构

```
my_web_tools/
├── index.html          # 主页面
├── css/
│   └── style.css      # 样式文件
├── js/
│   ├── main.js        # 主要功能脚本
│   ├── xpath-tools.js # XPath 工具
│   ├── cookie-tools.js# Cookie 工具
│   ├── time-tools.js  # 时间工具
│   ├── encoding-tools.js # 编码工具
│   ├── json-tools.js  # JSON 工具
│   └── jwt-tools.js   # JWT 工具
└── doc/
    └── maker_cookie_js.py # Cookie PKL 处理参考代码
```

## 使用方法

1. **直接打开**：在浏览器中打开 `index.html` 文件
2. **本地服务器**：使用任意 HTTP 服务器运行项目
3. **在线部署**：上传到任意 Web 服务器

## 特色功能

### 🔍 搜索功能
- 左侧导航支持实时搜索
- 可按工具名称或分类搜索
- 搜索时自动展开相关分类

### 📱 响应式设计
- 支持桌面和移动设备
- 自适应布局
- 友好的用户界面

### 🎨 现代化 UI
- Material Design 风格
- 流畅的动画效果
- 直观的操作反馈
- 深色主题支持

### ⚡ 高性能
- 纯前端实现，无需服务器
- 快速响应
- 离线可用

## 技术栈

- **HTML5**：语义化标记
- **CSS3**：现代样式和动画
- **Vanilla JavaScript**：原生 JS，无依赖
- **Font Awesome**：图标库

## 浏览器支持

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 开发计划

### 即将添加
- [ ] 更多编码格式支持
- [ ] 正则表达式测试工具
- [ ] 颜色转换工具
- [ ] 二维码生成器
- [ ] Markdown 预览器

### 功能增强
- [ ] PKL 文件解析的完整实现
- [ ] JWT 真实签名验证
- [ ] 批量处理功能
- [ ] 历史记录保存
- [ ] 工具收藏功能

## 贡献指南

1. Fork 本项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 联系方式

如果您有任何问题或建议，请通过以下方式联系：

- 创建 Issue
- 发送邮件
- 提交 PR

---

⭐ 如果这个项目对您有帮助，请给它一个 Star！