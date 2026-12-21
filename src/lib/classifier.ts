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

/**
 * 板块定义与收录标准 —— 用于 LLM 精确分类时严格对照，
 * 确保新闻内容符合收纳板块的特点与定义。
 */
const CATEGORY_DEFINITIONS: Record<string, string> = {
  '国家政策': '国务院及中央部委发布的政策文件、行政法规、部门规章、部委工作动态、国家层面制度安排等，来源多为政府网站或官方媒体',
  '地方政策': '各省市区县政府发布的政策法规、地方条例、地方标准、地方政府工作部署与解读，来源多为地方政府网站或官方媒体',
  '时政要闻': '国内政治重要动态：重要会议、领导人活动、党务政务要闻、官方重大消息发布；不含政策文件原文本身',
  '国际时事': '中国以外国家和地区的重要新闻事件、国际关系、外交动向、全球性议题，以及中国与国际社会的互动事件',
  '经济金融': '宏观经济数据、货币政策、财政税收、股市债市汇市、银行证券保险、贸易进出口、产业经济、企业经营活动等',
  '科技前沿': '硬科技领域的进展与成果：芯片半导体、航天卫星、量子科技、新能源、核能、生物技术、新材料等',
  '人工智能': 'AI 专属领域：大模型、机器学习、深度学习、神经网络、智能体、生成式AI、AIGC、AI 应用与产业动态；不含泛科技内容',
  '企业动态': '企业层面经营动态：上市融资、IPO、并购重组、业绩营收、产品发布、公司战略与人事变动等',
  '新技术新发现': '科学研究新发现、新发明、新材料、考古发现、重要论文成果等突破性、首创性内容',
  '文化教育': '教育政策与考试招生、学校动态、文化艺术活动、博物馆非遗、文学影视、图书出版、历史文化等',
  '社会民生': '就业社保、住房养老、人口生育、交通出行、社会治安、事故灾害、天气气候、城市管理等百姓生活相关',
  '健康环境': '医疗卫生、疾病防控、药品疫苗、健康科普、生态环境保护、双碳战略、污染治理、自然生态等',
  '博览会/展会': '各类博览会、展览会、展销会、峰会论坛的举办、参展、开幕闭幕、成果发布等',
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

export async function classifyByLLM(items: RawNewsItem[]): Promise<Map<string, { categories: string[]; confidence: number; keep: boolean }>> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return new Map();

  const results = new Map<string, { categories: string[]; confidence: number; keep: boolean }>();

  // Limit to first 60 items max to keep parallel batches within platform function timeout
  const itemsToProcess = items.slice(0, 60);
  console.log(`[Classifier] Processing ${itemsToProcess.length} items via LLM (${items.length} total, capped at 60)`);

  // Build category definitions text
  const defsText = Object.entries(CATEGORY_DEFINITIONS)
    .map(([name, def]) => `- ${name}：${def}`)
    .join('\n');

  // Process in batches of 10, all concurrently to bound total latency
  const batches: Array<Promise<void>> = [];
  for (let i = 0; i < itemsToProcess.length; i += 10) {
    const batch = itemsToProcess.slice(i, i + 10);
    batches.push((async () => {
      const payload = batch.map((item, idx) => ({
        index: idx,
        title: item.title,
        summary: (item.summary || '').slice(0, 120),
        source: item.source,
      }));

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout per batch (parallel batches, keep total under platform limit)

        const res = await fetch('https://api.deepseek.com/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              {
                role: 'system',
                content: `你是一名资深中文新闻编辑，负责两件事：1) 甄别新闻是否真实可信、具有收录价值；2) 依据板块定义准确归类。

【真实性甄别】
- 仅收录：来源为官方或权威媒体（政府网站、新华社、人民日报、央视、中新网等官方主流媒体）、事实清晰、有明确出处、无夸大失实的内容
- 不收录（keep=false）：疑似谣言、标题党、内容夸张失实、无信息来源的小道消息、营销软文、广告性质、内容模糊无法证实的
- 注意：本站所有新闻都来自官方/权威来源，你重点排除其中低质、营销、与新闻无关的内容

【板块定义与收录标准】（严格对照定义判断，不得随意归类）
${defsText}

返回JSON格式：{"results":[{"index":0,"categories":["主类别"],"confidence":0.9,"keep":true,"reason":"不超过15字的判断理由"}]}
- 每条新闻只返回一个主类别（categories[0]）
- confidence 为0-1，表示对该类别判断的把握
- keep 为 true/false，决定该条新闻是否收录
- 若判断为失实或低质不收录，keep=false 且 categories 可为空数组`,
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

        if (!res.ok) return;
        const data = await res.json();
        const content = data.choices?.[0]?.message?.content;
        if (!content) return;

        const parsed = JSON.parse(content);
        const resultArr = parsed.results || [];

        for (const r of resultArr) {
          if (r.index !== undefined && batch[r.index]) {
            const cats: string[] = Array.isArray(r.categories) ? r.categories : [];
            results.set(batch[r.index].url, {
              categories: cats,
              confidence: typeof r.confidence === 'number' ? r.confidence : 0,
              keep: r.keep !== false, // Default to keep when field missing
            });
          }
        }
      } catch (err) {
        console.error('[Classifier] LLM batch failed:', err instanceof Error ? err.message : err);
      }
    })());
  }
  await Promise.all(batches);

  return results;
}

export async function classifyNews(
  items: RawNewsItem[]
): Promise<Array<RawNewsItem & { category: string; subCategory?: string }>> {
  // Step 1: Rule-based classification (fallback baseline)
  const ruleResults = items.map(item => ({
    ...item,
    ...classifyByRules(item),
  }));

  // Step 2: LLM precise classification for ALL items (with authenticity check)
  // Rule results serve as fallback when LLM fails or confidence is low
  let llmResults = new Map<string, { categories: string[]; confidence: number; keep: boolean }>();
  if (process.env.DEEPSEEK_API_KEY) {
    try {
      llmResults = await classifyByLLM(items);
    } catch (err) {
      console.error('[Classifier] LLM classification failed:', err instanceof Error ? err.message : err);
    }
  } else {
    console.log('[Classifier] No DEEPSEEK_API_KEY, using rule-based classification only');
  }

  if (llmResults.size === 0) {
    console.log(`[Classifier] Using rule-based classification for all ${items.length} items`);
    return ruleResults;
  }

  // Step 3: Merge LLM results with rule fallback
  const final: Array<RawNewsItem & { category: string; subCategory?: string }> = [];
  let kept = 0;
  let rejected = 0;

  for (const item of ruleResults) {
    const llmResult = llmResults.get(item.url);

    if (llmResult) {
      // Authenticity gate: reject untrustworthy / low-quality news
      if (llmResult.keep === false) {
        rejected++;
        continue;
      }
      // Accept LLM category when confidence is sufficient
      if (llmResult.confidence >= 0.6 && llmResult.categories.length > 0) {
        kept++;
        final.push({
          ...item,
          category: llmResult.categories[0],
          subCategory: item.category !== llmResult.categories[0] ? item.category : item.subCategory,
        });
        continue;
      }
    }
    // Fallback to rule-based classification
    kept++;
    final.push(item);
  }

  console.log(`[Classifier] Final: kept ${kept} items, rejected ${rejected} as untrustworthy/low-quality`);
  return final;
}
