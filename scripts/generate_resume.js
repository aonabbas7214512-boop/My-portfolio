// Generates a valid standard PDF file for Syed Aon Abbas Resume
import fs from 'fs';
import path from 'path';

function createResumePdf() {
  const content = [
    'BT',
    '/F1 22 Tf',
    '50 740 Td',
    '(SYED AON ABBAS) Tj',
    '/F2 12 Tf',
    '0 -24 Td',
    '(Full-Stack Software Engineer | aonabbas7214512@gmail.com) Tj',
    '0 -16 Td',
    '(GitHub: https://github.com/aonabbas7214512-boop  |  LinkedIn: https://www.linkedin.com/in/aon-abbas-774688413) Tj',
    '/F1 14 Tf',
    '0 -32 Td',
    '(PROFESSIONAL SUMMARY) Tj',
    '/F2 10 Tf',
    '0 -18 Td',
    '(Passionate Full-Stack Software Engineer specializing in modern WebGL graphics, Three.js, Laravel, React,) Tj',
    '0 -14 Td',
    '(and high-performance web systems. Dedicated to crafting fluid interactive experiences, clean architectures,) Tj',
    '0 -14 Td',
    '(and resilient scalable backends.) Tj',
    '/F1 14 Tf',
    '0 -28 Td',
    '(CORE PROJECTS) Tj',
    '/F1 11 Tf',
    '0 -18 Td',
    '(1. StudyVerse - Collaborative EdTech SaaS) Tj',
    '/F2 10 Tf',
    '0 -14 Td',
    '(   - Tech Stack: Laravel 11, React.js, Vite, Laravel Sanctum, MySQL) Tj',
    '0 -14 Td',
    '(   - Live Demo: https://studyverse-app.pages.dev) Tj',
    '0 -14 Td',
    '(   - Real-time collaborative workspace with secure multi-tenant authentication and course orchestration.) Tj',
    '/F1 11 Tf',
    '0 -20 Td',
    '(2. PakLearn LMS - Enterprise Learning Management System) Tj',
    '/F2 10 Tf',
    '0 -14 Td',
    '(   - Tech Stack: Laravel Backend, MySQL, RESTful APIs, Blade, Tailwind CSS) Tj',
    '0 -14 Td',
    '(   - Live Demo: https://pak-learn.freehosting.dev) Tj',
    '0 -14 Td',
    '(   - Comprehensive student & instructor portal with automated assessments and progress tracking.) Tj',
    '/F1 14 Tf',
    '0 -28 Td',
    '(TECHNICAL SKILLS) Tj',
    '/F2 10 Tf',
    '0 -18 Td',
    '(- Languages: JavaScript, TypeScript, PHP, Python, SQL, GLSL / Shaders, HTML5, CSS3) Tj',
    '0 -14 Td',
    '(- Frontend: Three.js, React.js, Vite, Tailwind CSS, WebGL, Canvas API, Next.js) Tj',
    '0 -14 Td',
    '(- Backend: Laravel, Node.js, Express, REST APIs, MySQL, PostgreSQL, Redis) Tj',
    '0 -14 Td',
    '(- Tools & DevOps: Git, GitHub, Docker, Linux, CI/CD, Postman, Vercel, Cloudflare Pages) Tj',
    'ET'
  ].join('\n');

  const stream = Buffer.from(content, 'utf-8');

  const pdf = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>
endobj
4 0 obj
<< /Length ${stream.length} >>
stream
${content}
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>
endobj
6 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 7
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000244 00000 n 
0000000300 00000 n 
0000000377 00000 n 
trailer
<< /Size 7 /Root 1 0 R >>
startxref
448
%%EOF
`;

  const targetDir = path.resolve('public/assets');
  if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'Aon_Abbas_Resume.pdf'), pdf, 'utf-8');
  console.log('Successfully generated public/assets/Aon_Abbas_Resume.pdf');
}

createResumePdf();
