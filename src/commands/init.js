import fs from "node:fs/promises";
import path from "node:path";

export async function initRepository(directory = process.cwd()) {
    const repositoryPath = path.resolve(directory);
    const gitCorePath = path.join(repositoryPath, ".gitcore");

    await fs.mkdir(
        path.join(gitCorePath, "objects"),
        { recursive: true }
    );

    await fs.mkdir(
        path.join(gitCorePath, "refs", "heads"),
        { recursive: true }
    );

    const config = {
        name: path.basename(repositoryPath),
        version: 1
    };

    await fs.writeFile(
        path.join(gitCorePath, "config.json"),
        JSON.stringify(config, null, 2)
    );

    await fs.writeFile(
        path.join(gitCorePath, "HEAD"),
        "ref: refs/heads/main\n"
    );

    return {
        name: config.name,
        path: gitCorePath,
        branch: "main"
    };
}
