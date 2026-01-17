# 原创评论检测 (Original Comment Detector)

这是一个基于 Tauri + React 的桌面应用程序，用于批量检测 Excel 表格中评论内容的原创性（查重）。通过计算文本相似度，快速识别重复或高度相似的评论。

## ✨ 主要功能

1.  **Excel 文件处理**
    - 支持导入 `.xlsx` 格式的 Excel 文件。
    - 自动解析表头和数据预览。

2.  **智能查重配置**
    - **雷同度阈值设置**：支持自定义相似度阈值（50%-100%），灵活控制查重严格程度。
    - **干扰文案排除**：支持设置排除关键词或固定文案，计算相似度时自动忽略这些内容，提高准确性。

3.  **灵活的列映射**
    - 自定义选择“内容列”（需要查重的文本）。
    - 自定义选择“时间列”（辅助参考）。
    - 自定义结果列名称。

4.  **本地高性能处理**
    - 所有数据处理均在本地完成，无需上传服务器，保障数据安全。
    - 使用 Jaccard 相似度算法（Bigrams）进行文本比对，在大批量数据下也能保持较高性能。

5.  **结果导出**
    - 处理完成后，自动在原表格数据中追加检测结果列。
    - 支持将处理后的数据导出为新的 Excel 文件。

## 🛠️ 技术栈

-   **核心框架**: [Tauri v2](https://tauri.app/) (Rust + Webview)
-   **前端框架**: [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
-   **构建工具**: [Vite](https://vitejs.dev/)
-   **UI 样式**: [TailwindCSS](https://tailwindcss.com/)
-   **图标库**: [Lucide React](https://lucide.dev/)
-   **Excel 处理**: [SheetJS (xlsx)](https://sheetjs.com/)

## 🚀 开发指南

### 环境要求

-   [Node.js](https://nodejs.org/) (建议 v18+)
-   [Rust](https://www.rust-lang.org/tools/install) (用于构建 Tauri 后端)

### 安装依赖

```bash
npm install
```

### 启动开发环境

```bash
npm run tauri:dev
```
此命令将同时启动前端开发服务器和 Tauri 桌面窗口。

### 打包构建

构建生产环境的应用程序（macOS/Windows/Linux）：

```bash
npm run tauri:build
```
构建产物将位于 `src-tauri/target/release/bundle` 目录下。

## 📝 算法说明

本应用使用 **Jaccard 相似度系数** 来计算文本相似度：
1.  将文本转换为 Bigrams（双字符组）集合。
2.  计算两个文本 Bigram 集合的交集与并集。
3.  相似度 = (交集大小 / 并集大小) * 100%。

此算法在处理短文本和长文本时均有较好的表现，且计算效率优于 Levenshtein 编辑距离算法。

## 📄 许可证

MIT License