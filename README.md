# 校园二手资源互换平台

极简版校园二手资源互换平台，支持无需登录即可发布与浏览。

## 目录结构

- `apps/web`: 前端 (Vite + React + Tailwind CSS)
- `apps/api`: JSON-server 数据源 (db.json)

## 开发环境

- Node.js 18+
- pnpm 10+

## 本地启动 (Windows)

1. 安装依赖
```bash
pnpm -C apps/web install
```

2. 配置环境变量
复制 `apps/web/.env.example` 为 `apps/web/.env` 并确保填入你的 Supabase 信息：
```bash
copy apps\web\.env.example apps\web\.env
```

3. 启动前端
```bash
pnpm dev:web
```

前端访问 `http://localhost:5173`，数据源为 Supabase `listings` 表。

## 数据结构

Supabase 中的 `listings` 表结构如下：

- `id`: 唯一标识符
- `school_name`: 学校名称 (必填)
- `item_name`: 物品名称 (必填)
- `category`: 物品分类 (书籍/电子产品/生活用品/其他)
- `contact_info`: 联系方式 (必填)
- `description`: 详细描述 (选填)
- `created_at`: 发布时间
