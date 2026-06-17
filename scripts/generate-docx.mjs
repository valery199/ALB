import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { marked } from "marked";
import HTMLtoDOCX from "html-to-docx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const guides = {
  lab: {
    input: "STUDENT-GUIDE.md",
    output: "ALB-LAB-GUIDE.docx",
    title: "ALB Lab Guide",
  },
  "path-routing": {
    input: "PATH-ROUTING-DEMO.md",
    output: "PATH-ROUTING-DEMO.docx",
    title: "ALB Path-Based Routing — One Target Group",
  },
};

const guideKey = process.argv[2] ?? "lab";
const guide = guides[guideKey];

if (!guide) {
  console.error(`Unknown guide: ${guideKey}. Use: ${Object.keys(guides).join(", ")}`);
  process.exit(1);
}

const inputFile = path.join(projectRoot, guide.input);
const outputFile = path.join(projectRoot, guide.output);

const markdown = fs.readFileSync(inputFile, "utf8");
const bodyHtml = marked.parse(markdown);

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${guide.title}</title>
  <style>
    body {
      font-family: "Calibri", "Segoe UI", Arial, sans-serif;
      font-size: 11pt;
      line-height: 1.45;
      color: #1a1a1a;
    }
    h1 { font-size: 20pt; color: #232f3e; }
    h2 { font-size: 14pt; color: #232f3e; margin-top: 18px; }
    h3 { font-size: 12pt; margin-top: 14px; }
    table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 10pt; }
    th, td { border: 1px solid #999; padding: 6px 8px; text-align: left; vertical-align: top; }
    th { background-color: #f0f0f0; }
    code { font-family: Consolas, "Courier New", monospace; background-color: #f4f4f4; }
    pre {
      background-color: #f6f8fa;
      border: 1px solid #e1e4e8;
      padding: 10px 12px;
      font-size: 9pt;
      font-family: Consolas, "Courier New", monospace;
      white-space: pre-wrap;
    }
    blockquote {
      border-left: 4px solid #ff9900;
      margin: 12px 0;
      padding: 6px 14px;
      background-color: #fff8ee;
    }
  </style>
</head>
<body>${bodyHtml}</body>
</html>`;

const docxBuffer = await HTMLtoDOCX(html, null, {
  table: { row: { cantSplit: true } },
  footer: false,
  pageNumber: false,
});

fs.writeFileSync(outputFile, docxBuffer);
console.log(`Created: ${outputFile}`);
