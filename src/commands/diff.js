import fs from "node:fs/promises";
import path from "node:path";

export async function getFileDiff(filename, directory = process.cwd()) {
    const repositoryPath = path.resolve(directory);
    const gitCorePath = path.join(repositoryPath, ".gitcore");

    try {
        await fs.access(gitCorePath);
    } catch {
        throw new Error("Not a GitCore repository.");
    }

    const headPath = path.join(gitCorePath, "HEAD");
    const head = await fs.readFile(headPath, "utf-8");

    const branchReference = head.trim().replace("ref: ", "");
    const branchPath = path.join(gitCorePath, branchReference);

    let committedFiles = {};

    try {
        const commitId = (await fs.readFile(branchPath, "utf-8")).trim();

        if (commitId) {
            const commitPath = path.join(
                gitCorePath,
                "objects",
                `${commitId}.json`
            );

            const data = await fs.readFile(commitPath, "utf-8");
            committedFiles = JSON.parse(data).files;
        }
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    const filePath = path.resolve(repositoryPath, filename);
    const relativePath = path.relative(repositoryPath, filePath);

    if (
        relativePath.startsWith("..") ||
        path.isAbsolute(relativePath)
    ) {
        throw new Error("File must be inside the repository.");
    }

    let currentContent;

    try {
        currentContent = await fs.readFile(filePath, "utf-8");
    } catch (error) {
        if (error.code === "ENOENT") {
            throw new Error("File does not exist.");
        }
        throw error;
    }

    const previousContent = committedFiles[relativePath];

    if (previousContent === undefined) {
        return `New file: ${relativePath}\n\n${currentContent
            .split("\n")
            .map(line => `+ ${line}`)
            .join("\n")}`;
    }

    const oldLines = previousContent.split("\n");
    const newLines = currentContent.split("\n");

    const differences = [];
    const maxLength = Math.max(oldLines.length, newLines.length);

    for (let i = 0; i < maxLength; i++) {
        const oldLine = oldLines[i];
        const newLine = newLines[i];

        if (oldLine === newLine) {
            differences.push(`  ${oldLine}`);
        } else {
            if (oldLine !== undefined) {
                differences.push(`- ${oldLine}`);
            }

            if (newLine !== undefined) {
                differences.push(`+ ${newLine}`);
            }
        }
    }

    return differences.join("\n");
}
