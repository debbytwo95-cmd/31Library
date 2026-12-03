// Install once on this Windows machine; ordinary preview needs no profile.
const fs = require('node:fs');
const path = require('node:path');
if (process.platform !== 'win32' || !process.env.APPDATA) throw new Error('This installer is for Windows.');
const bin = path.join(process.env.APPDATA, 'npm');
const original = path.join(bin, 'node_modules/live-server/live-server.js');
if (!fs.existsSync(original)) throw new Error('The original global live-server installation was not found.');
const entry = path.resolve(__dirname, 'live-server.cjs');
const node = process.execPath;
const command = path.join(bin, 'live-server.cmd');
const powershell = path.join(bin, 'live-server.ps1');
const shell = path.join(bin, 'live-server');
for (const file of [command, powershell, shell]) {
    const backup = file + '.31library-original';
    if (fs.existsSync(file) && !fs.existsSync(backup)) fs.copyFileSync(file, backup, fs.constants.COPYFILE_EXCL);
}
fs.writeFileSync(command, `@echo off\r\n"${node}" "${entry}" %*\r\nexit /b %errorlevel%\r\n`);
fs.writeFileSync(shell, `#!/bin/sh\nexec "${node.replaceAll('\\', '/')}" "${entry.replaceAll('\\', '/')}" "$@"\n`);
// Prefer .cmd in PowerShell too, without changing its execution policy.
if (fs.existsSync(powershell)) fs.unlinkSync(powershell);
console.log('Installed live-server shortcut for CMD and PowerShell. Original launchers are backed up.');
