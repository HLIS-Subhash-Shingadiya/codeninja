/**
 * Claude Code PreToolUse hook — blocks any git command from Claude.
 *
 * Receives tool input as JSON via stdin.
 * Exit 2  → block the tool call (stdout shown to Claude as reason).
 * Exit 0  → allow the tool call.
 *
 * Catches all invocation patterns:
 *   git status
 *   cd /path && git commit
 *   echo done; git push
 *   git -C /path log
 */

'use strict';

let data = '';

process.stdin.on('data', chunk => { data += chunk; });

process.stdin.on('end', () => {
    try {
        const input   = JSON.parse(data);
        const command = (input.command || '').trim();

        // Match git at start of command, or after ;  &&  ||  |  newline
        const GIT_PATTERN = /(?:^|[;&|\n])\s*git\b/;

        if (GIT_PATTERN.test(command)) {
            process.stdout.write(
                'Blocked: git commands are not permitted for Claude in this repository.\n' +
                'All version control operations must be performed manually by the developer.'
            );
            process.exit(2);
        }
    } catch (_) {
        // Unparseable input — allow through, do not crash the hook
    }

    process.exit(0);
});
