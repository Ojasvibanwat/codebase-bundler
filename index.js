#!/usr/bin/env node
import fs from 'fs/promises';
import path from 'path';

const targetDir = process.argv[2];
const customOutputName = process.argv[3];

// Global list of folders and boilerplate files to completely ignore
const IGNORE_LIST = new Set([
  // Version Control & System
  '.git', '.svn', '.hg', '.DS_Store', 'Thumbs.db',
  
  // Package/Dependency Managers (Folders)
  'node_modules', 'bower_components',     // JavaScript
  '.venv', 'venv', 'env', '.pytest_cache', // Python
  'target', '.gradle', '.m2',              // Java / Rust
  'vendor',                                // Go / Ruby / PHP
  '.bundle',                               // Ruby
  
  // Language Boilerplate & CLI Wrappers (Files to skip)
  'mvnw', 'mvnw.cmd',                      // Maven wrappers
  'gradlew', 'gradlew.bat',                // Gradle wrappers
  'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', // JS locks
  'Gemfile.lock',                          // Ruby locks
  'Cargo.lock',                            // Rust locks
  'go.sum',                                // Go locks
  'Pipfile.lock', 'poetry.lock',           // Python locks
  
  // IDE / Editor configurations
  '.idea', '.vscode', '*.suo', '*.ntvs*', '*.njsproj', '*.sln', '*.swp'
]);

// Set of binary, asset, and document extensions to skip
const IGNORE_EXTENSIONS = new Set([
  // Images & Media
  '.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.mp4', '.mp3', '.pdf',
  // Documents & Tool Outputs (Including self-referencing markdown files)
  '.md', '.txt', '.csv', '.xlsx', '.docx',
  // Executables & Compiled binaries
  '.exe', '.dll', '.class', '.jar', '.war', '.so', '.dylib', '.bin',
  // Archives
  '.zip', '.tar', '.gz', '.rar', '.7z'
]);

function shouldIgnore(name, ext) {
  if (IGNORE_LIST.has(name)) return true;
  if (IGNORE_EXTENSIONS.has(ext.toLowerCase())) return true;
  return false;
}

// --- NEW FUNCTION: Generates visual ASCII tree structure ---
async function generateTree(dirPath, prefix = "") {
  let tree = [];
  const items = await fs.readdir(dirPath, { withFileTypes: true });
  
  // Filter items using our same rule, and sort them so folders/files are predictable
  const filteredItems = items
    .filter(item => !shouldIgnore(item.name, path.extname(item.name)))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (let i = 0; i < filteredItems.length; i++) {
    const item = filteredItems[i];
    const isLast = i === filteredItems.length - 1;
    const connector = isLast ? "└── " : "├── ";
    
    tree.push(`${prefix}${connector}${item.name}`);
    
    if (item.isDirectory()) {
      const indent = isLast ? "    " : "│   ";
      const subTree = await generateTree(path.join(dirPath, item.name), prefix + indent);
      if (subTree) tree.push(subTree);
    }
  }
  
  return tree.join("\n");
}

async function getFiles(dir) {
  let results = [];
  const items = await fs.readdir(dir, { withFileTypes: true });
  
  for (const item of items) {
    const ext = path.extname(item.name);
    if (shouldIgnore(item.name, ext)) continue;

    const fullPath = path.join(dir, item.name);
    
    if (item.isDirectory()) {
      const subDirFiles = await getFiles(fullPath);
      results = results.concat(subDirFiles);
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

async function processProject() {
  if (!targetDir) {
    console.error("❌ Error: Please provide a target directory path.");
    console.log("Usage: node index.js <path-to-project> [optional-output-name.md]");
    process.exit(1);
  }

  try {
    const resolvedPath = path.resolve(targetDir);
    const projectName = path.basename(resolvedPath);
    const outputFile = customOutputName || `${projectName}-context.md`;
    
    console.log(`Scanning target: ${resolvedPath}...`);
    
    let markdownContent = `# Project Context: ${projectName}\n\n`;
    
    // --- NEW: Append the visual directory tree structure ---
    markdownContent += `## Directory Structure\n\`\`\`\n`;
    markdownContent += `${projectName}/\n`;
    markdownContent += await generateTree(resolvedPath);
    markdownContent += `\n\`\`\`\n\n---\n\n`;
    
    markdownContent += `## Project Files\n\n`;
    
    const allFiles = await getFiles(resolvedPath);
    
    for (const filePath of allFiles) {
      const relativePath = path.relative(resolvedPath, path.resolve(filePath));
      
      markdownContent += `### File: \`${relativePath}\`\n`;
      
      const ext = path.extname(filePath).replace('.', '');
      markdownContent += `\`\`\`${ext}\n`;
      
      try {
        const content = await fs.readFile(filePath, 'utf-8');
        markdownContent += content;
      } catch (readError) {
        markdownContent += `[Error reading file: ${readError.message}]`;
      }
      
      markdownContent += `\n\`\`\`\n\n`;
    }
    
    await fs.writeFile(outputFile, markdownContent, 'utf-8');
    console.log(`\n🎉 Success! Entire codebase bundled into: ${outputFile}`);
    
  } catch (error) {
    console.error("Error processing project:", error);
  }
}

processProject();