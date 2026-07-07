# Fluent 仓储中枢

一个基于 `Vite + React + Tailwind CSS + shadcn/ui` 的仓储管理系统前端演示项目。视觉方向参考 Windows 11 与 Fluent 2：浅色渐变背景、亚克力玻璃卡片、清晰轮廓、柔和圆角和轻量动效。

## 功能演示

- 多仓总览、库位健康、库存周转和预警指标。
- 入库、出库、调拨、盘点、采购、销售、报表等模块切换。
- SKU 搜索、仓库筛选、库存表格、低库存提示。
- 待办任务、作业队列、二维码追踪和单据抽屉。
- 可在 GitHub Pages 上静态部署。

## 本地运行

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

## GitHub Pages 部署

1. 将项目推送到 GitHub 仓库的 `main` 分支。
2. 在仓库 `Settings -> Pages` 中选择 `GitHub Actions`。
3. 推送后工作流会自动构建并发布 `dist`。

`vite.config.ts` 已设置 `base: "./"`，适配仓库子路径部署。
