const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const BUILDS_DIR = path.join(process.cwd(), 'content', 'builds');
const OUTPUT_FILE = path.join(process.cwd(), 'public', 'data', 'builds-projects.json');
// Drafts (`draft: true`) stay out of production; `npm run dev` passes --include-drafts
const includeDrafts = process.argv.includes('--include-drafts') || process.env.INCLUDE_DRAFTS === '1';

function generateBuildsData() {
    if (!fs.existsSync(BUILDS_DIR)) {
        console.log('No builds directory found.');
        return;
    }

    const files = fs.readdirSync(BUILDS_DIR);
    const projects = files
        .filter(file => file.endsWith('.md'))
        .map(file => {
            const filePath = path.join(BUILDS_DIR, file);
            const fileContent = fs.readFileSync(filePath, 'utf-8');
            const { data, content } = matter(fileContent);
            const slug = file.replace('.md', '');

            return {
                slug,
                ...data,
                // Category shown on the Projects page and in Terminal Mode.
                // Set `category:` in the build's front matter; this default keeps the old behaviour.
                category: data.category || (slug === 'rialwrites' ? 'Software Development' : 'AI & Agent Systems'),
                // Date used for sorting on the Projects page and `latest` in Terminal Mode.
                date: data.date instanceof Date ? data.date.toISOString().split('T')[0] : (data.date || '2026-12-12'),
                content
            };
        })
        .filter(build => includeDrafts || !(build.draft === true || build.draft === 'true'));

    if (!fs.existsSync(path.dirname(OUTPUT_FILE))) {
        fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
    }

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(projects, null, 2));
    console.log(`Builds data generated! Found ${projects.length} projects.`);
}

generateBuildsData();
