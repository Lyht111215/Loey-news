import type { RawNewsItem } from './news-sources';

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  '国家政策': ['国务院', '中央', '全国人大', '政协', '部委', '国家', '中央办公厅', '中共中央', '政策文件', '行政法规', '国务院令'],
  '地方政策': ['省政府', '市政府', '自治区', '地方政策', '地方条例', '省级', '市级', '区县政府', '地方标准'],
  '时政要闻': ['两会', '领导人', '外交部', '习近平', '李强', '政治局', '常委', '中央委员会', '党代会', '阅兵'],
  '国际时事': ['联合国', '白宫', '欧盟', '北约', 'G7', 'G20', '国际', '全球', '外国', '海外', '美国', '俄罗斯', '欧洲', '日本', '中东', '俄乌'],
  '经济金融': ['GDP', 'CPI', '央行', '利率', '股市', 'A股', '金融', '银行', '证券', '基金', '经济', '贸易', '出口', '进口', '汇率', '人民币', '财政', '税收'],
  '科技前沿': ['芯片', '半导体', '量子', '航天', '卫星', '5G', '6G', '新能源', '核能', '超导', '科技', '科研', '实验室', '火箭', '探测器'],
  '人工智能': ['AI', '人工智能', '大模型', 'GPT', '机器学习', '深度学习', '神经网络', 'ChatGPT', '生成式', '智能体', 'AGI', 'LLM', 'AIGC', 'Sora'],
  '企业动态': ['公司', '企业', '上市', 'IPO', '营收', '利润', '并购', '融资', '估值', '腾讯', '阿里', '字节', '华为', '小米', '比亚迪', '苹果', '谷歌'],
  '新技术新发现': ['发现', '突破', '首创', '新技术', '新材料', '新物种', '考古', '研究', '论文', 'Nature', 'Science', '专利'],
  '文化教育': ['教育', '学校', '高考', '大学', '考试', '文化', '博物馆', '非遗', '文学', '艺术', '电影', '图书', '遗产'],
  '社会民生': ['民生', '就业', '社保', '住房', '养老', '人口', '生育', '城市', '交通', '治安', '事故', '灾害', '天气', '暴雨', '地震'],
  '健康环境': ['健康', '医疗', '医院', '药品', '疫苗', '疫情', '环保', '碳排放', '污染', '生态', '气候', '绿色', '碳中和', '生物'],
  '博览会/展会': ['博览会', '展会', '展览', '航展', '车展', '书展', '艺博会', '进博会', '广交会', '服贸会', '数博会', '智博会', '博览会', 'Expo', 'Fair', 'Convention', '会展中心', '展览馆', '参展', '展商', '开幕', '闭幕', '展区', '展馆', '展位'],
};

export function classifyByRules(item: RawNewsItem): { category: string; subCategory?: string } {
  const text = `${item.title} ${item.summary || ''}`;

  // First: if source has a default category, use it as primary
  const defaultCat = item.defaultCategory;

  // Then try keyword matching for a potentially better fit
  let bestMatch = '';
  let bestScore = 0;

  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (text.includes(kw)) {
        score += kw.length; // longer keyword matches = higher confidence
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = cat;
    }
  }

  // If keyword match is strong enough, use it; otherwise fall back to source default
  if (bestScore >= 4 && bestMatch !== defaultCat) {
    return { category: bestMatch, subCategory: defaultCat };
  }

  return { category: defaultCat || '时政要闻' };
}

export async function classifyByLLM(items: RawNewsItem[]): Promise<Map<string, { categories: string[]; confidence: number }>> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return new Map();

  const results = new Map<string, { categories: string[]; confidence: number }>();

  // Limit to first 100 items max to avoid excessive API calls
  const itemsToProcess = items.slice(0, 100);
  console.log(`[Classifier] Processing ${itemsToProcess.length} items via LLM (${items.length} total, capped at 100)`);

  // Process in batches of 10
  for (let i = 0; i < itemsToProcess.length; i += 10) {
    const batch = itemsToProcess.slice(i, i + 10);
    const payload = batch.map((item, idx) => ({
      index: idx,
      title: item.title,
      summary: (item.summary || '').slice(0, 100),
      sourceDefault: item.defaultCategory,
    }));

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout per batch
      
      const res = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-flash',
          messages: [
            {
              role: 'system',
              content: `你是一个中文新闻分类器。将新闻分类到以下13个类别之一：国家政策、地方政策、时政要闻、国际时事、经济金融、科技前沿、人工智能、企业动态、新技术新发现、文化教育、社会民生、健康环境、博览会/展会。
返回JSON格式：{"results":[{"index":0,"categories":["主类别"],"confidence":0.9}]}
每条新闻只返回一个主类别。confidence范围0-1。`,
            },
            {
              role: 'user',
              content: JSON.stringify(payload),
            },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.1,
        }),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);

      if (!res.ok) continue;
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) continue;

      const parsed = JSON.parse(content);
      const resultArr = parsed.results || [];

      for (const r of resultArr) {
        if (r.index !== undefined && batch[r.index]) {
          const cats: string[] = Array.isArray(r.categories) ? r.categories : [];
          results.set(batch[r.index].url, {
            categories: cats,
            confidence: typeof r.confidence === 'number' ? r.confidence : 0,
          });
        }
      }
    } catch (err) {
      console.error('[Classifier] LLM batch failed:', err instanceof Error ? err.message : err);
    }
  }

  return results;
}

export async function classifyNews(
  items: RawNewsItem[]
): Promise<Array<RawNewsItem & { category: string; subCategory?: string }>> {
  // Step 1: Rule-based classification
  const ruleResults = items.map(item => ({
    ...item,
    ...classifyByRules(item),
  }));

  // Step 2: Only use LLM for items without a default category (uncertain classification)
  // Skip LLM for items that already have a source-based default category
  const uncertainItems = ruleResults.filter(item => !item.defaultCategory);
  
  if (uncertainItems.length > 0 && process.env.DEEPSEEK_API_KEY) {
    try {
      console.log(`[Classifier] Using LLM for ${uncertainItems.length} uncertain items`);
      const llmResults = await classifyByLLM(uncertainItems);
      return ruleResults.map(item => {
        const llmResult = llmResults.get(item.url);
        if (llmResult && llmResult.confidence > 0.7 && llmResult.categories.length > 0) {
          return {
            ...item,
            category: llmResult.categories[0],
            subCategory: item.category !== llmResult.categories[0] ? item.category : item.subCategory,
          };
        }
        return item;
      });
    } catch {
      // LLM failed, use rule results
      console.log('[Classifier] LLM failed, using rule-based results');
      return ruleResults;
    }
  }
  
  console.log(`[Classifier] Using rule-based classification for all ${items.length} items`);
  return ruleResults;
}
