// Project-aware entry, including terminals without a PowerShell profile.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const relative = path.relative(root, process.cwd());
const insideProject = relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
const args = process.argv.slice(2);

function run(entry, options = {}) {
    const child = spawn(process.execPath, [entry, ...(options.args ?? args)], {
        cwd: options.cwd ?? process.cwd(), stdio: 'inherit', windowsHide: true
    });
    child.on('error', error => { console.error(error.message); process.exitCode = 1; });
    child.on('exit', (code, signal) => { process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 1); });
    process.on('SIGINT', () => child.kill('SIGINT'));
    process.on('SIGTERM', () => child.kill('SIGTERM'));
}

async function preview() {
    if (!insideProject) {
        run(path.join(process.env.APPDATA, 'npm/node_modules/live-server/live-server.js'));
        return;
    }
    const noBrowser = args.includes('--no-browser');
    const viteArgs = args.filter(arg => arg !== '--no-browser');
    let port = 8080;
    for (let index = 0; index < viteArgs.length; index++) {
        if (viteArgs[index].startsWith('--port=')) port = Number(viteArgs[index].slice(7));
        else if (viteArgs[index] === '--port') port = Number(viteArgs[++index]);
    }
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Port must be between 1 and 65535.');
    const url = `http://127.0.0.1:${port}/`;
    let running = false;
    if (!viteArgs.some(arg => ['--help', '-h', '--version', '-v'].includes(arg))) {
        try {
            const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
            const html = await response.text();
            running = response.ok && html.includes('/@vite/client') && html.includes('31Library');
        } catch {
            // Vite reports unavailable ports and startup errors itself.
        }
    }
    if (running) {
        console.log(`31Library is already running: ${url}`);
        if (!noBrowser) {
            const browser = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], {
                detached: true, stdio: 'ignore', windowsHide: true
            });
            browser.on('error', error => { console.error(error.message); process.exitCode = 1; });
            browser.unref();
        }
        return;
    }
    const vite = path.join(root, 'node_modules/vite/bin/vite.js');
    if (!fs.existsSync(vite)) throw new Error('Project dependencies are missing. Run npm ci in ' + root);
    if (!noBrowser && !viteArgs.includes('--open')) viteArgs.push('--open');
    run(vite, { cwd: root, args: ['--host', '127.0.0.1', '--port', '8080', '--strictPort', ...viteArgs] });
}

preview().catch(error => { console.error(error.message); process.exitCode = 1; });
