import fs from "node:fs/promises";
import path from "node:path";

export async function checkoutBranch(name, directory = process.cwd()) {
    const repositoryPath = path.resolve(directory);
    const gitCorePath = path.join(repositoryPath, ".gitcore");
    const branchesPath = path.join(gitCorePath, "refs", "heads");

    // Validate branch name
    if (!/^[a-zA-Z0-9._-]+$/.test(name)) {
        throw new Error("Invalid branch name.");
    }

    // Check repository
    try {
        await fs.access(gitCorePath);
    } catch {
        throw new Error("Not a GitCore repository.");
    }

    const branchPath = path.join(branchesPath, name);

    // Check that the branch exists
    try {
        await fs.access(branchPath);
    } catch {
        throw new Error(`Branch '${name}' does not exist.`);
    }

    // Update HEAD
    await fs.writeFile(
        path.join(gitCorePath, "HEAD"),
        `ref: refs/heads/${name}\n`
    );

    return name;
}
