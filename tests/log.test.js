import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { initRepository } from "../src/commands/init.js";
import { addFile } from "../src/commands/add.js";
import { createCommit } from "../src/commands/commit.js";
import { getCommitHistory } from "../src/commands/log.js";

describe("Log command", () => {
    let tempDirectory;

    afterEach(async () => {
        if (tempDirectory) {
            await fs.rm(tempDirectory, {
                recursive: true,
                force: true
            });
        }
    });

    it("should return commits in reverse chronological order", async () => {
        tempDirectory = await fs.mkdtemp(
            path.join(os.tmpdir(), "gitcore-test-")
        );

        await initRepository(tempDirectory);

        await fs.writeFile(
            path.join(tempDirectory, "index.html"),
            "Version 1"
        );

        await addFile("index.html", tempDirectory);

        const firstCommit = await createCommit(
            "Initial commit",
            tempDirectory
        );

        await fs.writeFile(
            path.join(tempDirectory, "index.html"),
            "Version 2"
        );

        await addFile("index.html", tempDirectory);

        const secondCommit = await createCommit(
            "Update homepage",
            tempDirectory
        );

        const history = await getCommitHistory(tempDirectory);

        expect(history).toHaveLength(2);
        expect(history[0].id).toBe(secondCommit.id);
        expect(history[1].id).toBe(firstCommit.id);
    });
});
