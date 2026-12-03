const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const ROOT_DIR = path.resolve(__dirname, '../../');
const PRIMARY_CHECKER = path.join(ROOT_DIR, 'rule_checker', 'rule_checker.py');
const FALLBACK_CHECKER = path.join(ROOT_DIR, 'checker', 'rule_checker.py');

const CHECKER_SCRIPT = fs.existsSync(PRIMARY_CHECKER) ? PRIMARY_CHECKER : FALLBACK_CHECKER;
const PYTHON_CMD = process.env.PYTHON_PATH || 'python';

/**
 * Executes Python Rule Checker on provided input payload
 * @param {Object} inputPayload - JSON object with symptom, topology, show_output, etc.
 * @returns {Promise<Object>} - Parsed JSON results of rule checks
 */
function runRuleChecker(inputPayload) {
  return new Promise((resolve, reject) => {
    const jsonStr = JSON.stringify(inputPayload);
    const pythonProc = spawn(PYTHON_CMD, [CHECKER_SCRIPT, '--json']);

    let stdoutData = '';
    let stderrData = '';

    pythonProc.stdout.on('data', (data) => {
      stdoutData += data.toString();
    });

    pythonProc.stderr.on('data', (data) => {
      stderrData += data.toString();
    });

    pythonProc.on('close', (code) => {
      if (code !== 0) {
        console.error(`Rule checker exited with code ${code}:`, stderrData);
        // Return structured warning
        return resolve({
          status: 'WARN',
          overall_status: 'WARN',
          passed: 0,
          failed: 1,
          warnings: 1,
          total_checks: 1,
          issues: [
            {
              type: "CHECKER_EXECUTION_NOTICE",
              severity: "MEDIUM",
              message: stderrData || 'Execution completed with non-zero exit code'
            }
          ],
          checks: [
            {
              check: "Rule Checker Execution",
              status: "WARN",
              evidence: `Execution notice: ${stderrData || 'Completed with non-zero exit'}`,
              severity: "MEDIUM"
            }
          ]
        });
      }

      try {
        const parsed = JSON.parse(stdoutData);
        resolve(parsed);
      } catch (err) {
        console.error('Error parsing Python Rule Checker output:', err, stdoutData);
        resolve({
          status: 'WARN',
          overall_status: 'WARN',
          error: 'Failed to parse checker output',
          raw: stdoutData
        });
      }
    });

    // Write input payload to stdin and close stream
    pythonProc.stdin.write(jsonStr);
    pythonProc.stdin.end();
  });
}

module.exports = {
  runRuleChecker
};
