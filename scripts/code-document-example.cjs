/* Test the component contained in the delivered document on an independent page. */
const fs = require('node:fs/promises');
function exampleHTML(code) {
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:32px;background:#f7f7f8}.library-example{max-width:1320px;margin:auto;display:grid;min-height:calc(100svh - 64px);align-content:center;justify-items:center}.library-example>.library-magnetic-field,.library-example>.library-fluid-glow,.library-example>.library-earth{width:100%}</style></head><body><main class="library-example">' + code + '</main></body></html>';
}
async function writeExample(file, code) { await fs.writeFile(file, exampleHTML(code), 'utf8'); }
module.exports = { exampleHTML, writeExample };
