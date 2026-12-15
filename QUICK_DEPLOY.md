# 🚀 Loey 新闻推送 - 5 分钟部署到 Netlify

## 前提条件

- ✅ 有一个 GitHub 账号（没有的话去 https://github.com 注册，免费）
- ✅ 有一个 Netlify 账号（用 GitHub 账号直接登录，无需注册）

---

## 第 1 步：创建 GitHub 仓库（1 分钟）

1. 访问 https://github.com/new
2. 填写：
   - **Repository name**: `loey-news`
   - **Public**（公开）
   - ❌ 不要勾选 "Initialize this repository"
3. 点击 **Create repository**
4. **复制页面显示的仓库地址**（格式：`https://github.com/你的用户名/loey-news.git`）

---

## 第 2 步：推送代码（1 分钟）

在沙箱终端中运行以下命令（**替换仓库地址**）：

```bash
cd /workspace/projects
git remote add origin https://github.com/你的用户名/loey-news.git
git push -u origin main
```

> 💡 如果提示需要登录，使用 GitHub 账号密码或 Personal Access Token

---

## 第 3 步：Netlify 部署（2 分钟）

1. 访问 https://netlify.com
2. 点击 **"Add new site"** → **"Import an existing project"**
3. 选择 **GitHub** → 授权 Netlify 访问你的仓库
4. 选择 **loey-news** 仓库
5. 配置构建设置：
   - **Build command**: `pnpm run build`
   - **Publish directory**: `.next`
   - **Node version**: `24`
6. 点击 **"Deploy site"**

等待 2-5 分钟，部署完成后会显示你的网站域名！

---

## 第 4 步：配置环境变量（1 分钟）

在 Netlify 项目页面：

1. 点击 **Site settings** → **Environment variables** → **Add a variable**
2. 添加以下 6 个变量：

| Variable name | Value |
|---------------|-------|
| `SUPABASE_URL` | 你的 Supabase URL |
| `SUPABASE_ANON_KEY` | 你的 Supabase 匿名密钥 |
| `DEEPSEEK_API_KEY` | 你的 DeepSeek API 密钥 |
| `FEISHU_APP_ID` | `cli_ab90a90aa8789ccd` |
| `FEISHU_APP_SECRET` | 你的飞书 App Secret |
| `FEISHU_CHAT_ID` | `oc_993af2edfa0187731f321237e7a0a503` |

3. 点击 **Deploy** → **Trigger deploy** → **Deploy site** 重新部署

---

## 第 5 步：安装 Next.js 插件（30 秒）

1. 在 Netlify 项目页面点击 **Plugins**
2. 搜索 **`@netlify/plugin-nextjs`**
3. 点击 **Install**

---

## ✅ 完成！

你的网站现在可以通过以下地址访问：

```
https://随机名称.netlify.app
```

**特性：**
- ✅ 永久域名，不会断开
- ✅ 任何设备、任何浏览器直接访问
- ✅ 无需登录任何平台
- ✅ 推送代码到 GitHub 自动更新

---

## 🎯 自定义域名（可选）

1. 在 Netlify **Domain settings** 中添加自定义域名
2. 按提示配置 DNS 记录
3. Netlify 自动配置 SSL 证书

---

## 📝 环境变量获取方式

### Supabase
1. 访问 https://supabase.com/dashboard
2. 选择你的项目
3. **Settings** → **API**
4. 复制 **Project URL** 和 **anon public** 密钥

### DeepSeek
- 访问 https://platform.deepseek.com
- 在 **API Keys** 页面创建或查看密钥

### 飞书
- 已在项目中配置，使用上方表格中的值

---

## 🐛 故障排查

| 问题 | 解决方案 |
|------|----------|
| 构建失败 | 检查环境变量是否配置正确 |
| API 404 | 确认 `@netlify/plugin-nextjs` 已安装 |
| 页面空白 | 检查浏览器控制台错误 |
| 数据不显示 | 确认 Supabase 环境变量正确 |
| Git 推送失败 | 检查仓库地址是否正确 |

---

## 📞 需要帮助？

如果在任何步骤遇到问题，告诉我具体是哪一步，我会提供详细指导。
