#!/usr/bin/env node

/**
 * codeninja CLI
 * Installs the codeninja agent system into any project.
 * Detects the active IDE and writes the appropriate structure.
 *
 * Usage:
 *   codeninja init              Auto-detect IDE and install
 *   codeninja init --ide=<ide>  Force a specific IDE
 *   codeninja help              Show available commands
 *   codeninja version           Show installed version
 *
 * Supported IDEs:
 *   claude-code   Claude Code (.claude/ structure with CLAUDE.md + commands + agents)
 *   antigravity   Google Antigravity IDE (.agents/ structure + slash commands)
 *   cursor        Cursor IDE (.cursor/rules/ + .cursor/mcp.json)
 *   vscode        VS Code / GitHub Copilot (.github/ + .vscode/mcp.json)
 *   all           Install files for all four IDEs
 */

const fs   = require('fs');
const path = require('path');
const os   = require('os');
const { execSync } = require('child_process');

const args      = process.argv.slice(2);
const command   = args[0];
const ideFlag   = (args.find(a => a.startsWith('--ide=')) || '').replace('--ide=', '');

const projectRoot = process.cwd();
const destDir     = path.join(projectRoot, '.codeninja');
const srcDir      = path.dirname(__filename);

// ─── Command Router ───────────────────────────────────────────────────────────

if (!command || command === 'help') { printHelp(); process.exit(0); }
if (command === 'version') {
    const pkg = JSON.parse(fs.readFileSync(path.join(srcDir, 'package.json'), 'utf8'));
    console.log('codeninja v' + pkg.version);
    process.exit(0);
}
if (command === 'init') { runInit(); process.exit(0); }

console.error('Unknown command: ' + command + '\n');
printHelp();
process.exit(1);

// ─── IDE Detection ────────────────────────────────────────────────────────────

/**
 * Detects which IDE is likely active by checking for known config files and env vars.
 * @returns {'claude-code'|'antigravity'|'cursor'|'vscode'|'unknown'}
 */
// IDE detection priority:
// 1. .claude/   → claude-code
// 2. .agents/   → antigravity
// 3. .cursor/   → cursor
// 4. .vscode/   → vscode
function detectIDE() {
    // Check for Claude Code (highest priority)
    if (fs.existsSync(path.join(projectRoot, '.claude'))) {
        return 'claude-code';
    }
    // Antigravity: ~/.gemini/antigravity/ directory exists
    if (process.env.ANTIGRAVITY_IDE ||
        fs.existsSync(path.join(os.homedir(), '.gemini', 'antigravity'))) {
        return 'antigravity';
    }
    // Cursor: ~/.cursor/ directory or Cursor-specific env vars
    if (process.env.CURSOR_TRACE || process.env.CURSOR_SESSION_ID ||
        fs.existsSync(path.join(os.homedir(), '.cursor'))) {
        return 'cursor';
    }
    // VS Code: VSCODE_PID, terminal integration, or ~/.vscode/ exists
    if (process.env.VSCODE_PID || process.env.TERM_PROGRAM === 'vscode' ||
        fs.existsSync(path.join(os.homedir(), '.vscode'))) {
        return 'vscode';
    }
    return 'unknown';
}

// ─── Init ─────────────────────────────────────────────────────────────────────

function runInit() {
    let targetIDE  = ideFlag || detectIDE();
    const installAll = targetIDE === 'all';

    if (!ideFlag && targetIDE === 'unknown') {
        console.log('\ncodeninja could not auto-detect your IDE.');
        console.log('Installing for all supported IDEs instead.');
        console.log('(Use --ide=claude-code | --ide=antigravity | --ide=cursor | --ide=vscode to be specific)\n');
        targetIDE = 'all';
    }

    const detectedLabel = ideFlag ? 'forced via --ide' : 'auto-detected';
    console.log('\ncodeninja — installing into ' + projectRoot);
    console.log('IDE: ' + (installAll ? 'all (claude-code + antigravity + cursor + vscode)' : targetIDE)
        + '  (' + detectedLabel + ')\n');

    if (fs.existsSync(destDir)) {
        console.log('codeninja is already installed. Delete .codeninja/ first to reinstall.\n');
        return;
    }

    const mcpServerAbsPath = path.join(destDir, 'mcp-server.js');
    fs.mkdirSync(destDir, { recursive: true });

    // ── 1: Core agent files ────────────────────────────────────────────────
    console.log('[ 1/6 ]  Copying core agent files...');
    copyDir(path.join(srcDir, 'agent'),    path.join(destDir, 'agent'));
    copyDir(path.join(srcDir, 'commands'), path.join(destDir, 'commands'));
    copyDir(path.join(srcDir, 'tasks'),    path.join(destDir, 'tasks'));
    fs.copyFileSync(path.join(srcDir, 'mcp-server.js'), path.join(destDir, 'mcp-server.js'));
    fs.writeFileSync(
        path.join(destDir, 'package.json'),
        JSON.stringify({ name: 'codeninja-mcp', private: true,
            dependencies: { '@modelcontextprotocol/sdk': '^1.0.0' } }, null, 2),
        'utf8'
    );

    // ── 2: Context directory ───────────────────────────────────────────────
    console.log('[ 2/6 ]  Creating context directory...');
    fs.mkdirSync(path.join(destDir, 'context'), { recursive: true });

    // ── 3: Install MCP SDK ─────────────────────────────────────────────────
    console.log('[ 3/6 ]  Installing MCP SDK...');
    try {
        execSync('npm install', { cwd: destDir, stdio: 'inherit' });
    } catch (e) {
        console.error('\nERROR: npm install failed inside .codeninja/\n' + e.message);
        process.exit(1);
    }

    // ── 4: IDE-specific project files ─────────────────────────────────────
    console.log('\n[ 4/6 ]  Writing IDE-specific files...');
    const ides = installAll ? ['claude-code', 'antigravity', 'cursor', 'vscode'] : [targetIDE];
    for (const ide of ides) {
        console.log('\n         ── ' + ide.toUpperCase() + ' ──');
        if (ide === 'claude-code') installClaudeCodeFiles();
        else if (ide === 'antigravity') installAntigravityFiles();
        else if (ide === 'cursor') installCursorFiles();
        else if (ide === 'vscode') installVSCodeFiles();
        else console.log('         Unknown IDE: ' + ide + ' — skipped');
    }

    // ── 5: Global MCP configs ──────────────────────────────────────────────
    console.log('\n[ 5/6 ]  Writing global MCP configs...');
    if (installAll || targetIDE === 'vscode') {
        writeGlobalMcpConfig(
            path.join(os.homedir(), '.vscode', 'mcp.json'),
            'servers', { type: 'stdio', command: 'node', args: [mcpServerAbsPath] }, 'VS Code'
        );
    }
    if (installAll || targetIDE === 'cursor') {
        writeGlobalMcpConfig(
            path.join(os.homedir(), '.cursor', 'mcp.json'),
            'mcpServers', { command: 'node', args: [mcpServerAbsPath] }, 'Cursor'
        );
    }
    if (installAll || targetIDE === 'antigravity') {
        writeAntigravityConfig(
            path.join(os.homedir(), '.gemini', 'antigravity', 'mcp_config.json'),
            mcpServerAbsPath
        );
    }

    // ── 6: .gitignore ──────────────────────────────────────────────────────
    console.log('\n[ 6/6 ]  Checking .gitignore...');
    const gitignorePath = path.join(projectRoot, '.gitignore');
    const giEntry = '\n# codeninja — MCP server dependencies (do not commit)\n.codeninja/node_modules/\n';
    if (fs.existsSync(gitignorePath)) {
        const content = fs.readFileSync(gitignorePath, 'utf8');
        if (!content.includes('.codeninja/node_modules')) {
            fs.appendFileSync(gitignorePath, giEntry, 'utf8');
            console.log('         .gitignore updated ✓');
        } else {
            console.log('         .gitignore already up to date — skipped');
        }
    } else {
        console.log('         No .gitignore found — skipped');
        console.log('         (/codeninja:init will add this automatically)');
    }

    printInstallSummary(mcpServerAbsPath, ides);
}

// ─── IDE file installers ──────────────────────────────────────────────────────

function installClaudeCodeFiles() {
    const src  = path.join(srcDir, 'ide', 'claude-code', '.claude');
    const dest = path.join(projectRoot, '.claude');
    if (!fs.existsSync(src)) { console.log('         [SKIP] ide/claude-code source not found'); return; }
    copyDir(src, dest);
    console.log('✓ Installed .claude/ (CLAUDE.md + 20 commands + 3 agents)');
}

function installAntigravityFiles() {
    const src  = path.join(srcDir, 'ide', 'antigravity', '.agents');
    const dest = path.join(projectRoot, '.agents');
    if (!fs.existsSync(src)) { console.log('         [SKIP] ide/antigravity source not found'); return; }
    copyDir(src, dest);
    const personaCount = countFiles(path.join(dest, 'personas'));
    const skillCount   = countDirs(path.join(dest, 'skills'));
    const wfCount      = countFiles(path.join(dest, 'workflows'));
    console.log('         .agents/personas/ (' + personaCount + ' personas) ✓');
    console.log('           global-orchestrator · nodejs-backend · database-architect · reactjs-frontend');
    console.log('         .agents/skills/ (' + skillCount + ' skill domains) ✓');
    console.log('           mcp-and-context · api-builder · database · reactjs · code-intelligence');
    console.log('         .agents/workflows/ (' + wfCount + ' slash commands) ✓');
}

function installCursorFiles() {
    const src  = path.join(srcDir, 'ide', 'cursor', '.cursor');
    const dest = path.join(projectRoot, '.cursor');
    if (!fs.existsSync(src)) { console.log('         [SKIP] ide/cursor source not found'); return; }
    copyDir(src, dest);
    const ruleCount = countFiles(path.join(dest, 'rules'));
    console.log('         .cursor/rules/ (' + ruleCount + ' scoped rule files) ✓');
    console.log('           01-global-orchestrator · 02-mcp-and-context · 03-api-builder');
    console.log('           04-database · 05-reactjs · 06-code-intelligence');
    console.log('         .cursor/mcp.json ✓');
}

function installVSCodeFiles() {
    const ideSrc = path.join(srcDir, 'ide', 'vscode');

    const githubSrc  = path.join(ideSrc, '.github');
    const githubDest = path.join(projectRoot, '.github');
    if (fs.existsSync(githubSrc)) {
        copyDir(githubSrc, githubDest);
        console.log('         .github/copilot-instructions.md ✓');
    }

    const vscodeSrc  = path.join(ideSrc, '.vscode');
    const vscodeDest = path.join(projectRoot, '.vscode');
    if (fs.existsSync(vscodeSrc)) {
        fs.mkdirSync(vscodeDest, { recursive: true });
        const mcpDest = path.join(vscodeDest, 'mcp.json');
        if (!fs.existsSync(mcpDest)) {
            fs.copyFileSync(path.join(vscodeSrc, 'mcp.json'), mcpDest);
            console.log('         .vscode/mcp.json ✓');
        } else {
            console.log('         .vscode/mcp.json already exists — skipped');
        }
    }
}

// ─── Config Writers ───────────────────────────────────────────────────────────

function writeGlobalMcpConfig(configPath, serversKey, entry, ideName) {
    try {
        fs.mkdirSync(path.dirname(configPath), { recursive: true });
        let existing = {};
        if (fs.existsSync(configPath)) {
            try { existing = JSON.parse(fs.readFileSync(configPath, 'utf8')); }
            catch { console.log('         Warning: ' + path.basename(configPath) + ' could not be parsed — overwriting.'); }
        }
        if (!existing[serversKey]) existing[serversKey] = {};
        const cur = existing[serversKey].codeninja;
        if (cur && JSON.stringify(cur.args) === JSON.stringify(entry.args)) {
            console.log('         ' + ideName + ' global config already current — skipped');
            return;
        }
        existing[serversKey].codeninja = entry;
        fs.writeFileSync(configPath, JSON.stringify(existing, null, 2), 'utf8');
        console.log('         ' + configPath + ' ✓');
    } catch (e) {
        console.log('         ' + ideName + ' global config skipped: ' + e.message);
    }
}

function writeAntigravityConfig(configPath, mcpServerAbsPath) {
    try {
        fs.mkdirSync(path.dirname(configPath), { recursive: true });
        let existing = { mcpServers: {} };
        if (fs.existsSync(configPath)) {
            try { existing = JSON.parse(fs.readFileSync(configPath, 'utf8')); }
            catch { console.log('         Warning: mcp_config.json parse failed — overwriting.'); }
        }
        if (!existing.mcpServers) existing.mcpServers = {};
        const cur = existing.mcpServers.codeninja;
        if (cur && cur.args && cur.args[0] === mcpServerAbsPath) {
            console.log('         Antigravity config already current — skipped');
            return;
        }
        existing.mcpServers.codeninja = { command: 'node', args: [mcpServerAbsPath] };
        fs.writeFileSync(configPath, JSON.stringify(existing, null, 2), 'utf8');
        console.log('         ~/.gemini/antigravity/mcp_config.json ✓');
    } catch (e) {
        console.log('         Antigravity config skipped: ' + e.message);
        console.log('         (OK if Antigravity is not installed)');
    }
}

// ─── Summary ──────────────────────────────────────────────────────────────────

function printInstallSummary(mcpServerAbsPath, ides) {
    const platform = process.platform;
    const claudeConfigPath = platform === 'win32'
        ? path.join(process.env.APPDATA || '%APPDATA%', 'Claude', 'claude_desktop_config.json')
        : platform === 'darwin'
            ? path.join(os.homedir(), 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json')
            : path.join(os.homedir(), '.config', 'claude', 'claude_desktop_config.json');

    let ideNotes = '';
    if (ides.includes('antigravity')) ideNotes += `
  Antigravity → ... → MCP Servers → Manage MCP Servers → Refresh
  Structure installed:
    .agents/personas/   4 personas (global-orchestrator, nodejs-backend, database-architect, reactjs-frontend)
    .agents/skills/     5 skill domains (mcp-and-context, api-builder, database, reactjs, code-intelligence)
    .agents/workflows/  20 slash commands
  Slash commands: /codeninja:init  /codeninja:api  /codeninja:design  /codeninja:audit
                  /codeninja:test  /codeninja:refactor  /codeninja:sync
                  /codeninja:explain  /codeninja:review  /codeninja:debug  /codeninja:optimize
                  /codeninja:db:create  /codeninja:db:modify  /codeninja:db:index
                  /codeninja:db:drop  /codeninja:db:seed  /codeninja:db:sync
                  @modularize  @validate-page  @integrate-api
`;
    if (ides.includes('cursor'))      ideNotes += `
  Cursor → reopen project → use /codeninja:* in AI Chat
  Rules installed: 6 scoped .mdc files (auto-loaded per file type)
    01-global-orchestrator  02-mcp-and-context  03-api-builder
    04-database  05-reactjs  06-code-intelligence
`;
    if (ides.includes('vscode'))      ideNotes += `
  VS Code → reopen project → use @workspace /codeninja:* in Copilot Chat
`;

    console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  codeninja installed successfully
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${ideNotes}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  CLAUDE DESKTOP  (manual — one time only)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  File: ${claudeConfigPath}

  Add inside "mcpServers":
    "codeninja": {
      "command": "node",
      "args": ["${mcpServerAbsPath}"]
    }

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Next: open project in your IDE → /codeninja:init
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);
}

function printHelp() {
    console.log(`
codeninja — AI agent scaffolding system

Usage:
  codeninja init               Install (auto-detects IDE)
  codeninja init --ide=<ide>   Force a specific IDE
  codeninja version            Show version
  codeninja help               Show this help

IDE values for --ide:
  claude-code  →  .claude/ (CLAUDE.md + 20 commands + 3 agents)
  antigravity  →  .agents/ structure (slash commands)
  cursor       →  .cursor/rules/ + mcp.json
  vscode       →  .github/copilot-instructions.md + .vscode/mcp.json
  all          →  all four IDEs

Examples:
  codeninja init
  codeninja init --ide=antigravity
  codeninja init --ide=all
`);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function copyDir(src, dest) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        const s = path.join(src, entry.name);
        const d = path.join(dest, entry.name);
        entry.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
    }
}

function countFiles(dir) {
    if (!fs.existsSync(dir)) return 0;
    return fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir, f)).isFile()).length;
}

function countDirs(dir) {
    if (!fs.existsSync(dir)) return 0;
    return fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir, f)).isDirectory()).length;
}
