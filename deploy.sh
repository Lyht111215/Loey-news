#!/bin/bash
# Loey 新闻推送 - 一键部署脚本
# 使用方法：bash deploy.sh

set -e

echo "=========================================="
echo "  Loey 新闻推送 - Netlify 部署准备"
echo "=========================================="
echo ""

# 检查 Git 配置
echo "📋 检查 Git 配置..."
if ! git config user.name &>/dev/null; then
    echo "⚠️  未配置 Git 用户名，请运行："
    echo "   git config --global user.name '你的名字'"
    exit 1
fi

if ! git config user.email &>/dev/null; then
    echo "⚠️  未配置 Git 邮箱，请运行："
    echo "   git config --global user.email '你的邮箱'"
    exit 1
fi

echo "✅ Git 配置正常"
echo ""

# 检查远程仓库
echo "📋 检查远程仓库..."
REMOTE=$(git remote get-url origin 2>/dev/null || echo "")

if [ -z "$REMOTE" ]; then
    echo "⚠️  未配置远程仓库"
    echo ""
    echo "请执行以下步骤："
    echo ""
    echo "1️⃣  在 GitHub 创建新仓库："
    echo "   - 访问 https://github.com/new"
    echo "   - 仓库名：loey-news"
    echo "   - 设为 Public（公开）"
    echo "   - 不要勾选 Initialize this repository"
    echo "   - 点击 Create repository"
    echo ""
    echo "2️⃣  复制仓库地址并运行："
    echo "   git remote add origin https://github.com/你的用户名/loey-news.git"
    echo ""
    exit 1
else
    echo "✅ 远程仓库：$REMOTE"
fi

echo ""

# 提交所有更改
echo "📦 提交代码更改..."
git add .
git commit -m "feat: 准备 Netlify 部署" || echo "（无新更改）"

echo ""

# 推送代码
echo "🚀 推送代码到 GitHub..."
git push -u origin main

echo ""
echo "=========================================="
echo "  ✅ 代码推送成功！"
echo "=========================================="
echo ""
echo "下一步：在 Netlify 部署"
echo ""
echo "1️⃣  访问 https://netlify.com"
echo "2️⃣  点击 'Add new site' → 'Import an existing project'"
echo "3️⃣  选择 GitHub 并授权"
echo "4️⃣  选择 'loey-news' 仓库"
echo "5️⃣  配置构建设置："
echo "    - Build command: pnpm run build"
echo "    - Publish directory: .next"
echo "6️⃣  点击 'Deploy site'"
echo ""
echo "7️⃣  配置环境变量（Site settings → Environment variables）："
echo "    - SUPABASE_URL"
echo "    - SUPABASE_ANON_KEY"
echo "    - DEEPSEEK_API_KEY"
echo "    - FEISHU_APP_ID"
echo "    - FEISHU_APP_SECRET"
echo "    - FEISHU_CHAT_ID"
echo ""
echo "8️⃣  安装插件（Plugins → @netlify/plugin-nextjs）"
echo ""
echo "📖 详细指南请查看：NETLIFY_DEPLOY.md"
echo ""
