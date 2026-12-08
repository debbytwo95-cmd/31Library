const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function delivery() {
  const window = {}, document = { currentScript: { src: 'http://localhost/31Library/assets/delivery.js' } };
  vm.runInNewContext(fs.readFileSync('assets/delivery.js', 'utf8'), { window, document, URL, Blob, TextEncoder });
  return window.LibraryDelivery;
}

test('Markdown attachment preserves complete component code and current multiline parameters', () => {
  const api = delivery();
  const bundle = { html: '<button>中文 `word`</button>', css: '/* license\n保留许可 */\nbutton{font-size:15px}', js: 'const text = `嵌套\n```html\n</script>\n````\n`; const current = 37;' };
  const prompt = '当前参数\n字号 15px\n```\n`````\n文字保持原样';
  const markdown = api.codeDocument(bundle, { id: 'example', title: 'Example · 示例', prompt });
  assert.ok(markdown.startsWith('# Example · 示例\n\n组件：example'));
  assert.ok(markdown.includes('作为附件上传给 Agent'));
  const code = markdown.match(/^(`{3,})html\n([\s\S]*?)\n\1(?=\n|$)/m);
  const params = markdown.match(/^(`{3,})text\n([\s\S]*?)\n\1(?=\n|$)/m);
  assert.equal(code[2], api.snippet(bundle), 'all code and licenses round trip without fence injection or truncation');
  assert.equal(params[2], prompt, 'current multiline parameter instructions remain intact');
  assert.doesNotMatch(markdown, /配套资源|ES module|工作台界面|class="library-header"/);
});

test('module attachments explain external resources, relative paths and source archive requirements', () => {
  const api = delivery();
  const readme = '保留 effect.js 和 assets/ 相对路径\n许可随包提供\n```';
  const markdown = api.codeDocument({ html: '<div class="earth"></div>', css: '', js: 'import { mount } from "./effect.js";', module: true }, {
    id: 'earth', title: 'Earth', archive: true, readme, prompt: '旋转速度 0.8',
  });
  assert.ok(markdown.includes('type="module"'));
  assert.ok(markdown.includes('通过 HTTP 服务运行'));
  assert.ok(markdown.includes('原项目的配套脚本、资源目录及许可文件'));
  assert.ok(markdown.includes('不内嵌配套目录中的二进制资源'));
  assert.ok(markdown.includes(readme));
});
