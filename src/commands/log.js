
import fs from "node:fs/promises";
import path from "node:path";

export async function getCommitHistory(directory = process.cwd()) {
    const repositoryPath = path.resolve(directory);
    const gitCorePath = path.join(repositoryPath, ".gitcore");

    // Read the current branch
    const headPath = path.join(gitCorePath, "HEAD");

    let head;

    try {
        head = await fs.readFile(headPath, "utf-8");
    } catch {
        throw new Error("Not a GitCore repository.");
    }

    const branchReference = head.trim().replace("ref: ", "");
    const branchPath = path.join(gitCorePath, branchReference);

    let commitId;

    try {
        commitId = (await fs.readFile(branchPath, "utf-8")).trim();
    } catch (error) {
        if (error.code === "ENOENT") return [];
        throw error;
    }

    const history = [];
    const objectsPath = path.join(gitCorePath, "objects");

    // Follow the parent commits
    while (commitId) {
        const commitPath = path.join(objectsPath, `${commitId}.json`);

        const data = await fs.readFile(commitPath, "utf-8");
        const commit = JSON.parse(data);

        history.push(commit);
        commitId = commit.parent;
    }

    return history;
}
