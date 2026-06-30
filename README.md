# Codebase Bundler

A lightweight, modern command-line tool designed to recursively scan a target directory, generate an ASCII directory tree structure, and bundle all project files (excluding boilerplate, binary, and system files) into a single Markdown context file. Built natively in Node.js using modern ES Modules.

---

## Prerequisites

To install and run this tool, you need to have **Node.js** and **npm** installed on your system.

### Option 1: Quick Install on Windows (PowerShell)
You can install Node.js via the Windows Package Manager (`winget`):
```powershell
winget install OpenJS.NodeJS.LTS
```
*Note: After installing, restart your terminal session to apply the environment path changes.*

### Option 2: Standard Installation (All Platforms)
Download and run the installer for your OS from the [Node.js Official Website](https://nodejs.org/). Choose the **LTS (Long Term Support)** version.

---

## Setup & Installation

To use `codebundle` globally as a command-line tool, follow these steps:

1. Navigate to the project directory:
   ```bash
   cd path/to/codebase-bundler
   ```

2. Link the package locally using `npm link`:
   ```bash
   npm link
   ```
   *Note: This links the binary specified in `package.json` (`codebundle`) to your global bin directory, making the command globally accessible.*

---

## Usage

Once installed and linked, you can run the tool from any folder using the `codebundle` command:

```bash
codebundle <path-to-project-directory> [optional-output-filename.md]
```

### Examples

* **Simple Bundling:**
  ```bash
  codebundle C:\Users\Lenovo\Desktop\my-app
  ```
  This creates a file named `my-app-context.md` in the current working directory containing the tree structure and the content of all files.

* **Custom Output File:**
  ```bash
  codebundle C:\Users\Lenovo\Desktop\my-app custom-bundle.md
  ```
  This bundles the project and saves it as `custom-bundle.md`.

---

**Key features in the code:**
- **Shebang (`#!/usr/bin/env node`)**: Added at the top of the file to declare that it should run using Node.js when executed as a shell binary command.
- **`process.argv` Parsing**: Parses the command-line arguments to resolve the target folder and optional custom output file name dynamically.
- **Tree Generation (`generateTree`)**: Recursively constructs an ASCII tree representing the visual structure of the project.
- **Dynamic Filter (`shouldIgnore`)**: Built-in logic to ignore version control, packages, compiled code, assets, lock files, and configurations.
