# Netlify 部署指南

## 部署步骤

### 1. 推送代码到 GitHub

```bash
# 初始化 Git（如果还没有）
git init
git add .
git commit -m "Initial commit"

# 推送到 GitHub
git remote add origin https://github.com/你的用户名/loey-news.git
git push -u origin main
```

### 2. 在 Netlify 部署

1. 访问 https://netlify.com
2. 点击 **"Add new site"** → **"Import an existing project"**
3. 选择 **GitHub** 并授权
4. 选择你的仓库 `loey-news`
5. 配置构建设置：
   - **Build command**: `pnpm run build`
   - **Publish directory**: `.next`
6. 点击 **"Deploy site"**

### 3. 配置环境变量

在 Netlify 项目设置中，添加以下环境变量：

| 变量名 | 说明 |
|--------|------|
| `SUPABASE_URL` | Supabase 项目 URL |
| `SUPABASE_ANON_KEY` | Supabase 匿名密钥 |
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥 |
| `FEISHU_APP_ID` | 飞书 App ID |
| `FEISHU_APP_SECRET` | 飞书 App Secret |
| `FEISHU_CHAT_ID` | 飞书 Chat ID |

路径：**Site settings** → **Environment variables** → **Add a variable**

### 4. 安装 Netlify Next.js 插件

在 Netlify 项目设置中：
1. 进入 **Plugins** 页面
2. 搜索并安装 **`@netlify/plugin-nextjs`**

### 5. 访问你的网站

部署完成后，Netlify 会分配一个域名：
- 格式：`https://随机名称.netlify.app`
- 可在 **Domain settings** 中自定义

---

## 注意事项

1. **API 路由**：Next.js API 路由会自动转换为 Netlify Functions
2. **环境变量**：必须在 Netlify UI 中配置，不要提交到代码库
3. **构建时间**：首次构建约 2-5 分钟
4. **自动部署**：推送代码到 main 分支会自动触发部署

---

## 自定义域名（可选）

1. 在 Netlify **Domain settings** 中添加自定义域名
2. 按提示配置 DNS 记录
3. Netlify 自动配置 SSL 证书

---

## 故障排查

| 问题 | 解决方案 |
|------|----------|
| 构建失败 | 检查环境变量是否配置正确 |
| API 404 | 确认 `@netlify/plugin-nextjs` 已安装 |
| 页面空白 | 检查浏览器控制台错误 |
| 数据不显示 | 确认 Supabase 环境变量正确 |
