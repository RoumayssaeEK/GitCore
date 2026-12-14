
import fs from "node:fs/promises";
import path from "node:path";

export async function manageBranch(name, directory = process.cwd()) {
    const repositoryPath = path.resolve(directory);
    const gitCorePath = path.join(repositoryPath, ".gitcore");
    const branchesPath = path.join(gitCorePath, "refs", "heads");

    // Check repository
    try {
        await fs.access(gitCorePath);
    } catch {
        throw new Error("Not a GitCore repository.");
    }

    const head = await fs.readFile(
        path.join(gitCorePath, "HEAD"),
        "utf-8"
    );

    const currentReference = head.trim().replace("ref: ", "");
    const currentBranch = path.basename(currentReference);

    // List branches
    if (!name) {
        const entries = await fs.readdir(branchesPath);

        return entries.map((branch) => ({
            name: branch,
            current: branch === currentBranch
        }));
    }

    // Validate branch name
    if (!/^[a-zA-Z0-9._-]+$/.test(name)) {
        throw new Error("Invalid branch name.");
    }

    const newBranchPath = path.join(branchesPath, name);

    // Check if branch already exists
    try {
        await fs.access(newBranchPath);
        throw new Error(`Branch '${name}' already exists.`);
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    // Copy current commit ID to the new branch
    const currentBranchPath = path.join(branchesPath, currentBranch);

    let currentCommit = "";

    try {
        currentCommit = await fs.readFile(currentBranchPath, "utf-8");
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    await fs.writeFile(newBranchPath, currentCommit);

    return {
        name,
        current: false
    };
}
