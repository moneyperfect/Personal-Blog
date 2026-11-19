import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(projectRoot, process.argv[2] || '../red-thread/dist');
const publicRoot = join(projectRoot, 'public');
const experienceRoot = join(publicRoot, 'experience');
let html = await readFile(join(source, 'index.html'), 'utf8');

if (!html.includes('id="scene-host"') || !html.includes('type="module"')) {
    throw new Error('Expected a built red-thread homepage with its live WebGL module.');
}

const editorialStart = html.indexOf('<div class="editorial-content">');
if (editorialStart !== -1) {
    const mainEnd = html.indexOf('</main>', editorialStart);
    if (mainEnd === -1) throw new Error('Unable to locate the end of the standalone demo content.');
    html = html.slice(0, editorialStart) + html.slice(mainEnd);
}

const copiedFiles = [];
async function copyDirectory(from, to, relative) {
    await mkdir(to, { recursive: true });
    for (const entry of await readdir(from, { withFileTypes: true })) {
        const nextRelative = `${relative}/${entry.name}`;
        if (entry.isDirectory()) {
            await copyDirectory(join(from, entry.name), join(to, entry.name), nextRelative);
        } else if (entry.isFile()) {
            await copyFile(join(from, entry.name), join(to, entry.name));
            copiedFiles.push(nextRelative);
        }
    }
}

await copyDirectory(join(source, 'assets'), join(publicRoot, 'assets'), 'assets');
await mkdir(experienceRoot, { recursive: true });
await rm(join(experienceRoot, 'ja.html'), { force: true });

const locale = 'zh';
const localized = html
    .replace(/<html lang="[^"]*">/, '<html lang="zh-CN">')
    .replace(/<title>[^<]*<\/title>/, '<title>Nas — 个人网站</title>')
    .replace('<a href="#notes">文章</a>', `<a href="/${locale}/blog">文章</a>`)
    .replace('<a href="#work">项目</a>', `<a href="/${locale}/projects">项目</a>`)
    .replace('<a href="#about">关于</a>', `<a href="/${locale}/about">关于</a>`)
    .replace(/<a class="skip-link" href="#notes">[^<]*<\/a>/, `<a class="skip-link" href="/${locale}/blog">阅读文章</a>`)
    .replaceAll('href="#home"', `href="/${locale}"`)
    .replaceAll("'./assets/", "'/assets/")
    .replace('</head>', [
        '    <link rel="canonical" href="https://nasbuild.dev/zh" />',
        '    <script async src="/api/home-analytics"></script>',
        '  </head>',
    ].join('\n'));

await writeFile(join(experienceRoot, 'zh.html'), localized);

await writeFile(join(experienceRoot, 'asset-manifest.json'), `${JSON.stringify({
    source: 'sites/red-thread',
    files: copiedFiles.sort(),
}, null, 2)}\n`);
console.log(`Synced the live homepage and ${copiedFiles.length} assets for /zh.`);
