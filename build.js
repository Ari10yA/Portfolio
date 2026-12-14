import { readFileSync } from "node:fs";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ejs from "ejs";

// Resolve project directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Source and destination directories
const publicDir = path.join(__dirname, "public");
const distDir = path.join(__dirname, "dist");

// Read portfolio metadata
const metadata = JSON.parse(
    readFileSync(path.join(__dirname, "metadata.json"), "utf8"),
);

// Clean previous build
await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });

// Copy static assets, excluding EJS templates
await cp(publicDir, distDir, {
    recursive: true,
    filter: (source) => !source.endsWith(".ejs"),
});

// Define pages and their template data
const pages = [
    {
        template: "index.ejs",
        output: "index.html",
        locals: {
            path: "/",
            mainProjects: metadata.HomePageProjects,
        },
    },
    {
        template: "Contact/contact.ejs",
        output: "contact/index.html",
        locals: {
            path: "/contact",
        },
    },
    {
        template: "AboutMe/about.ejs",
        output: "about/index.html",
        locals: {
            path: "/about",
            skills: metadata.Skill,
            about: metadata.About,
        },
    },
    {
        template: "Projects/project.ejs",
        output: "projects/index.html",
        locals: {
            path: "/projects",
            projectsData: metadata.ProjectsData,
        },
    },
    {
        template: "Experience/experience.ejs",
        output: "experience/index.html",
        locals: {
            path: "/experience",
            experiences: metadata.Experiences,
        },
    },
];

// Render EJS templates into static HTML
for (const page of pages) {
    const templatePath = path.join(publicDir, page.template);
    const outputPath = path.join(distDir, page.output);

    const html = await ejs.renderFile(templatePath, page.locals);

    await mkdir(path.dirname(outputPath), {
        recursive: true,
    });

    await writeFile(outputPath, html, "utf8");

    console.log(`Generated: ${page.output}`);
}

console.log("\nPortfolio build completed successfully!");
