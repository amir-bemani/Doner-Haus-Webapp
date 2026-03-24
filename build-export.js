const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, 'out');
const nextDir = path.join(outDir, '_next');
const assetsDir = path.join(outDir, 'assets');

// 1. Rename _next to assets
if (fs.existsSync(nextDir)) {
    fs.renameSync(nextDir, assetsDir);
    console.log('✅ Renamed "out/_next" to "out/assets"');
} else {
    console.log('⚠️ Directory "out/_next" not found. Might have already been renamed.');
}

// 2. Recursively find and replace "/_next/" and "\/_next\/" in all HTML/JS/CSS files
function replaceInDirectory(dir) {
    const files = fs.readdirSync(dir);

    files.forEach(file => {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            replaceInDirectory(fullPath);
        } else {
            // Only process text files
            const ext = path.extname(fullPath);
            if (['.html', '.js', '.css', '.json', '.txt'].includes(ext)) {
                let content = fs.readFileSync(fullPath, 'utf8');

                let changed = false;

                // Replace normal paths
                if (content.includes('/_next/')) {
                    content = content.replace(/\/_next\//g, '/assets/');
                    changed = true;
                }

                // Replace escaped paths in JS/JSON
                if (content.includes('\\/_next\\/')) {
                    content = content.replace(/\\\/_next\\\//g, '\\/assets\\/');
                    changed = true;
                }

                // Some Next.js chunks might encode paths without leading slash
                if (content.includes('"/_buildManifest.js"')) {
                    content = content.replace(/"\/_buildManifest\.js"/g, '"/assets/_buildManifest.js"');
                    changed = true;
                }
                if (content.includes('"/_ssgManifest.js"')) {
                    content = content.replace(/"\/_ssgManifest\.js"/g, '"/assets/_ssgManifest.js"');
                    changed = true;
                }

                if (changed) {
                    fs.writeFileSync(fullPath, content, 'utf8');
                    console.log(`Updated paths in: ${path.relative(outDir, fullPath)}`);
                }
            }
        }
    });
}

if (fs.existsSync(outDir)) {
    console.log('🔍 Scanning files for /_next/ references...');
    replaceInDirectory(outDir);
    console.log('✅ All references replaced successfully.');
} else {
    console.log('❌ Error: out/ directory does not exist.');
}
