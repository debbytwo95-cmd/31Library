// Standalone sites are copied with single-web and have no Vue studio entry.
export const websites = [
  ['web3', 'Web3', '跨链流动性协议', '连接每一条链 让价值自由流动 光珠星环 磁吸按钮'],
  ['saas', 'SaaS', '订阅收入分析平台', '订阅收入 一屏看清 数据看板 边缘光晕'],
  ['ai', 'AI', 'AI 模型平台', '前沿 AI 模型 智能体 数据像素弧 曲线填充按钮']
].map(([category, categoryLabel, name, keywords]) => ({
  id: category + '-hero',
  section: 'websites',
  category,
  categoryLabel,
  title: categoryLabel + ' Hero · ' + name,
  keywords,
  interactions: [],
  technologies: [],
  href: './single-web/websites/' + category + '-hero/index.html'
}));
