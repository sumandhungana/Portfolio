/* Builds the zip to upload to the Chrome Web Store and addons.mozilla.org. Run: node extension-store/pack.js */
const fs = require('fs'), path = require('path'), JSZip = require('../lib/jszip/jszip.min.js');

const root = path.join(__dirname, '..'), source = path.join(root, 'extension');
const text = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
for (const file of ['nepali-calendar.js', 'holidays.js']) {
    if (text(path.join(source, file)) !== text(path.join(root, 'js', file))) {
        console.error(`extension/${file} differs from js/${file}. Copy it over first (see extension/README.md).`);
        process.exit(1);
    }
}

const zip = new JSZip();
for (const entry of fs.readdirSync(source, { recursive: true, withFileTypes: true })) {
    const file = path.join(entry.parentPath, entry.name), name = path.relative(source, file).replaceAll('\\', '/');
    if (entry.isFile() && name !== 'README.md') zip.file(name, fs.readFileSync(file), { createFolders: false });
}
const out = path.join(__dirname, `miti-bar-${JSON.parse(text(path.join(source, 'manifest.json'))).version}.zip`);
zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }).then(data => {
    fs.writeFileSync(out, data);
    console.log(out, data.length + ' bytes\n' + Object.keys(zip.files).join('\n'));
});
