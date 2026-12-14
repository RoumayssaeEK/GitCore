
import fs from "node:fs/promises";
import path from "node:path";

export async function addFile(filename, directory = process.cwd()) {
    const repositoryPath = path.resolve(directory);
    const gitCorePath = path.join(repositoryPath, ".gitcore");

    // Check that a GitCore repository exists
    try {
        await fs.access(gitCorePath);
    } catch {
        throw new Error("Not a GitCore repository.");
    }

    // Read the file content
    const filePath = path.resolve(repositoryPath, filename);
    const content = await fs.readFile(filePath, "utf-8");

    // Create the staging area if it does not exist
    const stagingPath = path.join(gitCorePath, "staging.json");

    let stagingArea = {};

    try {
        const data = await fs.readFile(stagingPath, "utf-8");
        stagingArea = JSON.parse(data);
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    // Add the file to the staging area
    const relativePath = path.relative(repositoryPath, filePath);
    stagingArea[relativePath] = content;

    await fs.writeFile(
        stagingPath,
        JSON.stringify(stagingArea, null, 2)
    );

    return relativePath;
}
