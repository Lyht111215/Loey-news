export interface RawNewsItem {
  title: string;
  url: string;
  summary?: string;
  source: string;
  publishTime?: string;
  defaultCategory?: string;
}

export interface SourceDef {
  name: string;
  url: string;
  type: 'rss' | 'json' | 'html';
  defaultCategory: string;
}

export const NEWS_SOURCES: SourceDef[] = [
  // 国家政策
  {
    name: '中国政府网',
    url: 'https://www.gov.cn/zhengce/zuixin/ZUIXINZHENGCE.json',
    type: 'json',
    defaultCategory: '国家政策',
  },
  // 地方政策
  {
    name: '北京市政府',
    url: 'https://www.beijing.gov.cn/zhengce/zhengcefagui/',
    type: 'html',
    defaultCategory: '地方政策',
  },
  {
    name: '上海市政府',
    url: 'https://www.shanghai.gov.cn/nw12344/index.html',
    type: 'html',
    defaultCategory: '地方政策',
  },
  {
    name: '广东省政府',
    url: 'https://www.gd.gov.cn/zwgk/wjk/qbwj/',
    type: 'html',
    defaultCategory: '地方政策',
  },
  {
    name: '安徽省政府',
    url: 'https://www.ah.gov.cn/public/column/1681?type=4',
    type: 'html',
    defaultCategory: '地方政策',
  },
  {
    name: '河南省政府',
    url: 'https://www.henan.gov.cn/zwgk/zcjd/',
    type: 'html',
    defaultCategory: '地方政策',
  },
  {
    name: '陕西省政府',
    url: 'https://www.shaanxi.gov.cn/zfxxgk/fdzdgknr/zcwj/',
    type: 'html',
    defaultCategory: '地方政策',
  },
  // 人民网
  { name: '人民网-时政', url: 'http://www.people.com.cn/rss/politics.xml', type: 'rss', defaultCategory: '时政要闻' },
  { name: '人民网-国际', url: 'http://www.people.com.cn/rss/world.xml', type: 'rss', defaultCategory: '国际时事' },
  { name: '人民网-文化', url: 'http://www.people.com.cn/rss/culture.xml', type: 'rss', defaultCategory: '文化教育' },
  { name: '人民网-财经', url: 'http://www.people.com.cn/rss/finance.xml', type: 'rss', defaultCategory: '经济金融' },
  { name: '人民网-社会', url: 'http://www.people.com.cn/rss/society.xml', type: 'rss', defaultCategory: '社会民生' },
  { name: '人民网-教育', url: 'http://www.people.com.cn/rss/edu.xml', type: 'rss', defaultCategory: '文化教育' },
  { name: '人民网-法治', url: 'http://www.people.com.cn/rss/legal.xml', type: 'rss', defaultCategory: '国家政策' },
  { name: '人民网-IT', url: 'http://www.people.com.cn/rss/it.xml', type: 'rss', defaultCategory: '科技前沿' },
  { name: '人民网-环保', url: 'http://www.people.com.cn/rss/env.xml', type: 'rss', defaultCategory: '健康环境' },
  { name: '人民网-健康', url: 'http://www.people.com.cn/rss/health.xml', type: 'rss', defaultCategory: '健康环境' },
  { name: '人民网-军事', url: 'http://www.people.com.cn/rss/military.xml', type: 'rss', defaultCategory: '国际时事' },
  { name: '人民网-体育', url: 'http://www.people.com.cn/rss/sports.xml', type: 'rss', defaultCategory: '社会民生' },
  // 中新网
  { name: '中新网-滚动', url: 'https://www.chinanews.com.cn/rss/scroll-news.xml', type: 'rss', defaultCategory: '时政要闻' },
  { name: '中新网-财经', url: 'https://www.chinanews.com.cn/rss/finance.xml', type: 'rss', defaultCategory: '经济金融' },
  { name: '中新网-文化', url: 'https://www.chinanews.com.cn/rss/culture.xml', type: 'rss', defaultCategory: '文化教育' },
  { name: '中新网-社会', url: 'https://www.chinanews.com.cn/rss/society.xml', type: 'rss', defaultCategory: '社会民生' },
  { name: '中新网-国内', url: 'https://www.chinanews.com.cn/rss/china.xml', type: 'rss', defaultCategory: '时政要闻' },
  { name: '中新网-国际', url: 'https://www.chinanews.com.cn/rss/world.xml', type: 'rss', defaultCategory: '国际时事' },
  // 其他
  { name: '新浪-国内', url: 'https://rss.sina.com.cn/news/china/focus15.xml', type: 'rss', defaultCategory: '时政要闻' },
  { name: '新浪-科技', url: 'https://rss.sina.com.cn/tech/rollnews.xml', type: 'rss', defaultCategory: '科技前沿' },
  { name: '界面新闻', url: 'https://a.jiemian.com/index.php?m=article&a=rss', type: 'rss', defaultCategory: '经济金融' },
  { name: '量子位', url: 'https://www.qbitai.com/feed', type: 'rss', defaultCategory: '人工智能' },
  { name: '钛媒体', url: 'https://www.tmtpost.com/rss.xml', type: 'rss', defaultCategory: '科技前沿' },
];
