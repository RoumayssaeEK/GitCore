import fs from "node:fs/promises";
import path from "node:path";

async function getWorkingFiles(directory, relativeDirectory = "") {
    const currentPath = path.join(directory, relativeDirectory);
    const entries = await fs.readdir(currentPath, {
        withFileTypes: true
    });

    const files = {};

    for (const entry of entries) {
        if (
            entry.isDirectory() &&
            [".gitcore", ".git", "node_modules", "coverage"].includes(entry.name)
        ) {
            continue;
        }

        const relativePath = path.join(relativeDirectory, entry.name);

        if (entry.isDirectory()) {
            Object.assign(
                files,
                await getWorkingFiles(directory, relativePath)
            );
        } else if (entry.isFile()) {
            const filePath = path.join(directory, relativePath);
            files[relativePath] = await fs.readFile(filePath, "utf-8");
        }
    }

    return files;
}

export async function getRepositoryStatus(directory = process.cwd()) {
    const repositoryPath = path.resolve(directory);
    const gitCorePath = path.join(repositoryPath, ".gitcore");

    try {
        await fs.access(gitCorePath);
    } catch {
        throw new Error("Not a GitCore repository.");
    }

    // Read the current branch
    const headPath = path.join(gitCorePath, "HEAD");
    const head = await fs.readFile(headPath, "utf-8");

    const branchReference = head.trim().replace("ref: ", "");
    const branch = path.basename(branchReference);
    const branchPath = path.join(gitCorePath, branchReference);

    // Read the last commit
    let committedFiles = {};

    try {
        const commitId = (
            await fs.readFile(branchPath, "utf-8")
        ).trim();

        if (commitId) {
            const commitPath = path.join(
                gitCorePath,
                "objects",
                `${commitId}.json`
            );

            const data = await fs.readFile(commitPath, "utf-8");
            const commit = JSON.parse(data);
            committedFiles = commit.files;
        }
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    // Read staged files
    const stagingPath = path.join(gitCorePath, "staging.json");
    let stagedFiles = {};

    try {
        const data = await fs.readFile(stagingPath, "utf-8");
        stagedFiles = JSON.parse(data);
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    // Read current working directory files
    const workingFiles = await getWorkingFiles(repositoryPath);

    const staged = [];
    const modified = [];
    const untracked = [];
    const deleted = [];

    // Detect staged changes
    for (const [filename, content] of Object.entries(stagedFiles)) {
        if (committedFiles[filename] !== content) {
            staged.push(filename);
        }
    }

    // Detect modified and untracked files
    for (const [filename, content] of Object.entries(workingFiles)) {
        if (Object.hasOwn(stagedFiles, filename)) {
            if (content !== stagedFiles[filename]) {
                modified.push(filename);
            }
        } else if (Object.hasOwn(committedFiles, filename)) {
            if (content !== committedFiles[filename]) {
                modified.push(filename);
            }
        } else {
            untracked.push(filename);
        }
    }

    // Detect deleted tracked files
    for (const filename of Object.keys(committedFiles)) {
        if (!Object.hasOwn(workingFiles, filename)) {
            deleted.push(filename);
        }
    }

    return {
        branch,
        staged,
        modified,
        untracked,
        deleted
    };
}
