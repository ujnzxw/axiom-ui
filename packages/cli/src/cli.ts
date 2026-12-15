#!/usr/bin/env node
/**
 * @file cli.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Execute the Axiom UI command line and map results to process exit codes.
 */
import { runCli } from "./index.js";
const result = runCli(process.argv.slice(2));
if (result.stdout) process.stdout.write(result.stdout + "\n");
if (result.stderr) process.stderr.write(result.stderr + "\n");
process.exitCode = result.code;
