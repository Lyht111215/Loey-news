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

/**
 * 新闻源定义
 * 
 * 国务院相关部门新闻源统一归入【国家政策】板块：
 * - 国务院办公厅、国务院26个部委
 * - 国务院直属特设机构（国资委）
 * - 国务院14个直属机构（海关总署、税务总局、市场监管总局等）
 * - 国务院办事机构
 * - 国务院7个直属事业单位
 * - 国务院部委管理的17个国家局
 */
export const NEWS_SOURCES: SourceDef[] = [
  // ========== 国家政策（国务院及部委、直属机构） ==========
  {
    name: '中国政府网-最新政策',
    url: 'https://www.gov.cn/zhengce/zuixin/ZUIXINZHENGCE.json',
    type: 'json',
    defaultCategory: '国家政策',
  },
  {
    name: '中国政府网-国务院政策文件',
    url: 'https://www.gov.cn/zhengce/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '中国政府网-国务院办公厅',
    url: 'https://www.gov.cn/zhengce/content/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '国务院-部委动态',
    url: 'https://www.gov.cn/xinwen/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  // 国务院直属特设机构
  {
    name: '国资委',
    url: 'https://www.sasac.gov.cn/n2588025/n2588124/index.html',
    type: 'html',
    defaultCategory: '国家政策',
  },
  // 国务院直属机构
  {
    name: '海关总署',
    url: 'http://www.customs.gov.cn/customs/302249/302266/index.html',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '税务总局',
    url: 'https://www.chinatax.gov.cn/chinatax/n810341/n810823/index.html',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '市场监管总局',
    url: 'https://www.samr.gov.cn/xw/zj/art_list_zjdt.html',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '体育总局',
    url: 'https://www.sport.gov.cn/n4/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '统计局',
    url: 'https://www.stats.gov.cn/sj/zxfb/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '知识产权局',
    url: 'https://www.cnipa.gov.cn/col/col61/index.html',
    type: 'html',
    defaultCategory: '国家政策',
  },
  // 部委管理的国家局
  {
    name: '国家能源局',
    url: 'https://www.nea.gov.cn/xwfb/index.htm',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '国家数据局',
    url: 'https://www.nda.gov.cn/xwfb/index.html',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '国家移民局',
    url: 'https://www.nia.gov.cn/n897453/c170878/content.html',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '国家林草局',
    url: 'http://www.forestry.gov.cn/c/www/xwfb.html',
    type: 'html',
    defaultCategory: '国家政策',
  },
  // 部委新闻发布（扩充）
  {
    name: '发展改革委-新闻发布',
    url: 'https://www.ndrc.gov.cn/xwdt/xwfb/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '财政部-财政新闻',
    url: 'http://www.mof.gov.cn/zhengwuxinxi/caizhengxinwen/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '工业和信息化部-工作动态',
    url: 'https://www.miit.gov.cn/xwdt/gxdt/index.html',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '商务部-新闻发布',
    url: 'http://www.mofcom.gov.cn/article/xwfb/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '农业农村部-新闻动态',
    url: 'http://www.moa.gov.cn/xw/zwdt/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '教育部-工作动态',
    url: 'http://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '国家卫健委-新闻发布',
    url: 'http://www.nhc.gov.cn/xcs/yqfkdt/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '民政部-部委动态',
    url: 'https://www.mca.gov.cn/n152/n166/index.html',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '交通运输部-交通要闻',
    url: 'https://www.mot.gov.cn/jiaotongyaowen/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '住房城乡建设部-新闻',
    url: 'https://www.mohurd.gov.cn/xinwen/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '文化和旅游部-要闻',
    url: 'https://www.mct.gov.cn/whzx/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  {
    name: '生态环境部-新闻动态',
    url: 'https://www.mee.gov.cn/ywdt/',
    type: 'html',
    defaultCategory: '国家政策',
  },
  // ========== 地方政策（扩充至12省） ==========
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
  {
    name: '江苏省政府-要闻',
    url: 'http://www.jiangsu.gov.cn/',
    type: 'html',
    defaultCategory: '地方政策',
  },
  {
    name: '浙江省政府-政策',
    url: 'https://www.zj.gov.cn/',
    type: 'html',
    defaultCategory: '地方政策',
  },
  {
    name: '四川省政府-文件',
    url: 'https://www.sc.gov.cn/10462/10464/10465/10474/index.shtml',
    type: 'html',
    defaultCategory: '地方政策',
  },
  {
    name: '湖北省政府-政策文件',
    url: 'https://www.hubei.gov.cn/zfxxgk/fdzdgknr/zcwj/',
    type: 'html',
    defaultCategory: '地方政策',
  },
  {
    name: '山东省政府',
    url: 'http://www.shandong.gov.cn/',
    type: 'html',
    defaultCategory: '地方政策',
  },
  // ========== 人民网（12频道） ==========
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
  // ========== 中新网（6频道） ==========
  { name: '中新网-滚动', url: 'https://www.chinanews.com.cn/rss/scroll-news.xml', type: 'rss', defaultCategory: '时政要闻' },
  { name: '中新网-财经', url: 'https://www.chinanews.com.cn/rss/finance.xml', type: 'rss', defaultCategory: '经济金融' },
  { name: '中新网-文化', url: 'https://www.chinanews.com.cn/rss/culture.xml', type: 'rss', defaultCategory: '文化教育' },
  { name: '中新网-社会', url: 'https://www.chinanews.com.cn/rss/society.xml', type: 'rss', defaultCategory: '社会民生' },
  { name: '中新网-国内', url: 'https://www.chinanews.com.cn/rss/china.xml', type: 'rss', defaultCategory: '时政要闻' },
  { name: '中新网-国际', url: 'https://www.chinanews.com.cn/rss/world.xml', type: 'rss', defaultCategory: '国际时事' },
  // ========== 其他 ==========
  { name: '新浪-国内', url: 'https://rss.sina.com.cn/news/china/focus15.xml', type: 'rss', defaultCategory: '时政要闻' },
  { name: '新浪-科技', url: 'https://rss.sina.com.cn/tech/rollnews.xml', type: 'rss', defaultCategory: '科技前沿' },
  { name: '界面新闻', url: 'https://a.jiemian.com/index.php?m=article&a=rss', type: 'rss', defaultCategory: '经济金融' },
  { name: '量子位', url: 'https://www.qbitai.com/feed', type: 'rss', defaultCategory: '人工智能' },
  { name: '钛媒体', url: 'https://www.tmtpost.com/rss.xml', type: 'rss', defaultCategory: '科技前沿' },
  // ========== 官方权威媒体（扩充） ==========
  { name: '新华网-时政', url: 'http://www.news.cn/politics/', type: 'html', defaultCategory: '时政要闻' },
  { name: '新华网-国际', url: 'http://www.news.cn/world/', type: 'html', defaultCategory: '国际时事' },
  { name: '新华网-财经', url: 'http://www.news.cn/fortune/', type: 'html', defaultCategory: '经济金融' },
  { name: '新华网-科技', url: 'http://www.news.cn/tech/', type: 'html', defaultCategory: '科技前沿' },
  { name: '中国网-时政', url: 'http://www.china.com.cn/', type: 'html', defaultCategory: '时政要闻' },
  { name: '中国日报中文网-要闻', url: 'https://cn.chinadaily.com.cn/', type: 'html', defaultCategory: '国际时事' },
  { name: '光明网-时政', url: 'https://politics.gmw.cn/', type: 'html', defaultCategory: '时政要闻' },
  { name: '经济日报-经济', url: 'http://www.ce.cn/', type: 'html', defaultCategory: '经济金融' },
  { name: '中国科技网-科技', url: 'http://www.stdaily.com/', type: 'html', defaultCategory: '科技前沿' },
  { name: '环球网-国际', url: 'https://world.huanqiu.com/', type: 'html', defaultCategory: '国际时事' },
  { name: '中国新闻网-法治', url: 'https://www.chinanews.com.cn/rss/fazhi.xml', type: 'rss', defaultCategory: '社会民生' },
  { name: '中国新闻网-健康', url: 'https://www.chinanews.com.cn/rss/jk.xml', type: 'rss', defaultCategory: '健康环境' },
  { name: '中国新闻网-科学', url: 'https://www.chinanews.com.cn/rss/kj.xml', type: 'rss', defaultCategory: '科技前沿' },
  { name: '中国新闻网-体育', url: 'https://www.chinanews.com.cn/rss/sports.xml', type: 'rss', defaultCategory: '社会民生' },
  { name: '中国新闻网-生活', url: 'https://www.chinanews.com.cn/rss/life.xml', type: 'rss', defaultCategory: '社会民生' },
  { name: '中国新闻网-汽车', url: 'https://www.chinanews.com.cn/rss/auto.xml', type: 'rss', defaultCategory: '企业动态' },
  // ========== 博览会/展会 ==========
  // 注：博览会/展会类新闻主要通过关键词匹配从现有数据源中筛选
  // 关键词：博览会、展会、展览、航展、车展、进博会、广交会等
  // ========== 中央电视台 ==========
  {
    name: 'CCTV-2 财经频道',
    url: 'https://jingji.cctv.com/',
    type: 'html',
    defaultCategory: '经济金融',
  },
  {
    name: 'CCTV-13 新闻频道',
    url: 'https://news.cctv.com/',
    type: 'html',
    defaultCategory: '时政要闻',
  },
];
