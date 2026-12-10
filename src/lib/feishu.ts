/**
 * 飞书机器人推送模块
 * 
 * 环境变量：
 * - FEISHU_APP_ID: 飞书应用 App ID
 * - FEISHU_APP_SECRET: 飞书应用 App Secret
 * - FEISHU_CHAT_ID: 飞书群聊 ID（可选，不填则不推送）
 */

const FEISHU_APP_ID = process.env.FEISHU_APP_ID || '';
const FEISHU_APP_SECRET = process.env.FEISHU_APP_SECRET || '';
const FEISHU_CHAT_ID = process.env.FEISHU_CHAT_ID || '';

interface TenantAccessToken {
  tenant_access_token: string;
  expire: number;
}

let tokenCache: TenantAccessToken | null = null;
let tokenExpireTime = 0;

/**
 * 获取 tenant_access_token
 */
async function getTenantAccessToken(): Promise<string> {
  const now = Date.now();
  
  // 使用缓存的 token（提前 5 分钟刷新）
  if (tokenCache && tokenCache.tenant_access_token && now < tokenExpireTime - 5 * 60 * 1000) {
    return tokenCache.tenant_access_token;
  }

  const response = await fetch('https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_id: FEISHU_APP_ID,
      app_secret: FEISHU_APP_SECRET,
    }),
  });

  if (!response.ok) {
    throw new Error(`获取飞书 token 失败：${response.status}`);
  }

  const data = await response.json();
  
  if (data.code !== 0) {
    throw new Error(`获取飞书 token 失败：${data.msg}`);
  }

  tokenCache = data;
  tokenExpireTime = now + data.expire * 1000;
  
  return data.tenant_access_token;
}

/**
 * 格式化新闻消息（富文本）
 */
function formatNewsMessage(news: Array<{category: string; title: string; url: string; source: string}>): string {
  // 按类别分组
  const grouped = news.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, Array<{title: string; url: string; source: string}>>);

  const categoryIcons: Record<string, string> = {
    '国家政策': '🔴',
    '地方政策': '🟠',
    '时政要闻': '🔵',
    '国际时事': '🌍',
    '经济金融': '💰',
    '科技前沿': '🔬',
    '人工智能': '🤖',
    '企业动态': '🏢',
    '新技术新发现': '💡',
    '文化教育': '📚',
    '社会民生': '👥',
    '健康环境': '🌿',
    '博览会/展会': '🎪',
  };

  let message = `📰 **Loey 新闻推送**\n`;
  message += `⏰ ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}\n\n`;

  for (const [category, items] of Object.entries(grouped)) {
    const icon = categoryIcons[category] || '📌';
    message += `${icon} **${category}** (${items.length}条)\n`;
    
    // 最多显示 5 条
    const displayItems = items.slice(0, 5);
    for (const item of displayItems) {
      message += `• ${item.title}\n`;
    }
    
    if (items.length > 5) {
      message += `  ...还有${items.length - 5}条\n`;
    }
    message += '\n';
  }

  message += `共 ${news.length} 条新闻，点击访问完整版 →`;
  
  return message;
}

/**
 * 发送消息到飞书群聊
 */
export async function sendToFeishuChat(news: Array<{category: string; title: string; url: string; source: string}>): Promise<{success: boolean; message: string}> {
  if (!FEISHU_APP_ID || !FEISHU_APP_SECRET) {
    return { success: false, message: '飞书应用配置缺失' };
  }

  if (!FEISHU_CHAT_ID) {
    return { success: false, message: '飞书群聊 ID 未配置' };
  }

  try {
    const token = await getTenantAccessToken();
    const content = formatNewsMessage(news);

    const response = await fetch('https://open.feishu.cn/open-apis/im/v1/messages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        receive_id: FEISHU_CHAT_ID,
        receive_id_type: 'chat_id',
        msg_type: 'interactive',
        content: JSON.stringify({
          config: {
            wide_screen_mode: true,
          },
          header: {
            title: {
              tag: 'plain_text',
              content: '📰 Loey 新闻推送',
            },
            template: 'blue',
          },
          elements: [
            {
              tag: 'markdown',
              content: content,
            },
            {
              tag: 'action',
              actions: [
                {
                  tag: 'button',
                  text: {
                    tag: 'plain_text',
                    content: '查看完整版',
                  },
                  url: process.env.COZE_PROJECT_DOMAIN_DEFAULT || 'https://demo.dev.coze.site',
                  type: 'primary',
                },
              ],
            },
          ],
        }),
      }),
    });

    if (!response.ok) {
      return { success: false, message: `发送失败：${response.status}` };
    }

    const data = await response.json();
    
    if (data.code !== 0) {
      return { success: false, message: `发送失败：${data.msg}` };
    }

    return { success: true, message: '发送成功' };
  } catch (error) {
    return { 
      success: false, 
      message: `发送失败：${error instanceof Error ? error.message : String(error)}` 
    };
  }
}

/**
 * 获取飞书配置状态
 */
export function getFeishuConfigStatus(): {
  configured: boolean;
  appId: boolean;
  appSecret: boolean;
  chatId: boolean;
} {
  return {
    configured: !!(FEISHU_APP_ID && FEISHU_APP_SECRET && FEISHU_CHAT_ID),
    appId: !!FEISHU_APP_ID,
    appSecret: !!FEISHU_APP_SECRET,
    chatId: !!FEISHU_CHAT_ID,
  };
}
