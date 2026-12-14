import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

export async function createCommit(message, directory = process.cwd()) {
    const repositoryPath = path.resolve(directory);
    const gitCorePath = path.join(repositoryPath, ".gitcore");

    try {
        await fs.access(gitCorePath);
    } catch {
        throw new Error("Not a GitCore repository.");
    }

    if (!message || !message.trim()) {
        throw new Error("Commit message cannot be empty.");
    }

    const stagingPath = path.join(gitCorePath, "staging.json");
    let stagedFiles;

    try {
        const data = await fs.readFile(stagingPath, "utf-8");
        stagedFiles = JSON.parse(data);
    } catch (error) {
        if (error.code === "ENOENT") {
            throw new Error("Nothing to commit.");
        }
        throw error;
    }

    if (Object.keys(stagedFiles).length === 0) {
        throw new Error("Nothing to commit.");
    }

    // Read the current branch
    const headPath = path.join(gitCorePath, "HEAD");
    const head = await fs.readFile(headPath, "utf-8");
    const branchReference = head.trim().replace("ref: ", "");
    const branchPath = path.join(gitCorePath, branchReference);

    let parent = null;

    try {
        parent = (await fs.readFile(branchPath, "utf-8")).trim() || null;
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    // Load the previous snapshot
    let previousFiles = {};

    if (parent) {
        const parentPath = path.join(
            gitCorePath,
            "objects",
            `${parent}.json`
        );

        const parentData = await fs.readFile(parentPath, "utf-8");
        const parentCommit = JSON.parse(parentData);
        previousFiles = parentCommit.files;
    }

    // Build the complete snapshot
    const files = {
        ...previousFiles,
        ...stagedFiles
    };

    const timestamp = new Date().toISOString();

    const commitData = {
        message,
        files,
        parent,
        timestamp
    };

    const content = JSON.stringify(commitData);
    const id = createHash("sha256")
        .update(content)
        .digest("hex");

    const commit = { id, ...commitData };

    // Save the commit
    const objectsPath = path.join(gitCorePath, "objects");

    await fs.mkdir(objectsPath, { recursive: true });

    await fs.writeFile(
        path.join(objectsPath, `${id}.json`),
        JSON.stringify(commit, null, 2)
    );

    // Update the current branch
    await fs.mkdir(path.dirname(branchPath), { recursive: true });
    await fs.writeFile(branchPath, id);

    // Clear the staging area
    await fs.writeFile(stagingPath, "{}");

    return commit;
}
