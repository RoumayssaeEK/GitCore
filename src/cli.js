#!/usr/bin/env node

import { initRepository } from "./commands/init.js";
import { addFile } from "./commands/add.js";
import { createCommit } from "./commands/commit.js";
import { getCommitHistory } from "./commands/log.js";
import { manageBranch } from "./commands/branch.js";
import { checkoutBranch } from "./commands/checkout.js";
import { getRepositoryStatus } from "./commands/status.js";
import { getFileDiff } from "./commands/diff.js";

const [command, ...args] = process.argv.slice(2);

async function main() {
    try {
        switch (command) {
            case "init": {
                const [directory] = args;
                const repository = await initRepository(directory);

                console.log("Initialized empty GitCore repository:");
                console.log(repository.path);
                break;
            }

            case "add": {
                const [directory, filename] = args;

                if (!directory || !filename) {
                    throw new Error("Usage: add <directory> <filename>");
                }

                const addedFile = await addFile(filename, directory);
                console.log(`Added '${addedFile}' to staging area.`);
                break;
            }

            case "commit": {
                const [directory, ...messageParts] = args;
                const message = messageParts.join(" ");

                if (!directory || !message) {
                    throw new Error('Usage: commit <directory> "message"');
                }

                const commit = await createCommit(message, directory);

                console.log("Commit created successfully!");
                console.log(`ID: ${commit.id}`);
                console.log(`Message: ${commit.message}`);
                break;
            }

            case "log": {
                const [directory] = args;

                if (!directory) {
                    throw new Error("Usage: log <directory>");
                }

                const history = await getCommitHistory(directory);

                if (history.length === 0) {
                    console.log("No commits yet.");
                    break;
                }

                for (const commit of history) {
                    console.log(`\ncommit ${commit.id}`);
                    console.log(`Date: ${commit.timestamp}`);
                    console.log(`    ${commit.message}`);
                }
                break;
            }

            case "branch": {
                const [directory, name] = args;

                if (!directory) {
                    throw new Error("Usage: branch <directory> [name]");
                }

                const result = await manageBranch(name, directory);

                if (Array.isArray(result)) {
                    if (result.length === 0) {
                        console.log("No branches found.");
                    }

                    for (const branch of result) {
                        console.log(`${branch.current ? "* " : "  "}${branch.name}`);
                    }
                } else {
                    console.log(`Branch '${result.name}' created.`);
                }
                break;
            }

            case "checkout": {
                const [directory, name] = args;

                if (!directory || !name) {
                    throw new Error("Usage: checkout <directory> <branch>");
                }

                const branch = await checkoutBranch(name, directory);
                console.log(`Switched to branch '${branch}'.`);
                break;
            }
            case "status": {
                const [directory] = args;
                const status = await getRepositoryStatus(directory);

                console.log(`On branch ${status.branch}`);
                console.log("\nChanges to be committed:");
                if (status.staged.length > 0) {
                    for (const file of status.staged) {
                        console.log(`  ${file}`);
                    }
                } else {
                    console.log("  (no changes to commit)");
                }

                console.log("\nChanges not staged for commit:");
                if (status.modified.length > 0) {
                    for (const file of status.modified) {
                        console.log(`  ${file}`);
                    }
                } else {
                    console.log("  (no changes to commit)");
                }

                console.log("\nUntracked files:");
                if (status.untracked.length > 0) {
                    for (const file of status.untracked) {
                        console.log(`  ${file}`);
                    }
                } else {
                    console.log("  (no untracked files)");
                }

                console.log("\nDeleted files:");
                if (status.deleted.length > 0) {
                    for (const file of status.deleted) {
                        console.log(`  ${file}`);
                    }
                } else {
                    console.log("  (no deleted files)");
                }
                break;
            }
            case "diff": {
                const [directory, filename] = args;
                
                if(!filename) {
                    throw new Error("Please specify a filename to view the diff.");
                }

                const diff = await getFileDiff(filename, directory);
                console.log('\n${diff}\n');
                break;
            }
            default:
                console.log("GitCore - Lightweight Version Control System");
                console.log("\nAvailable commands:");
                console.log("  init <directory>");
                console.log("  add <directory> <filename>");
                console.log('  commit <directory> "message"');
                console.log("  log <directory>");
                console.log("  branch <directory> [name]");
                console.log("  checkout <directory> <branch>");
        }
    } catch (error) {
        console.error("Error:", error.message);
        process.exitCode = 1;
    }
}

main();
