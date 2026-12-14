import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { initRepository } from "../src/commands/init.js";
import { addFile } from "../src/commands/add.js";
import { createCommit } from "../src/commands/commit.js";

describe("Commit command", () => {
    let tempDirectory;

    afterEach(async () => {
        if (tempDirectory) {
            await fs.rm(tempDirectory, {
                recursive: true,
                force: true
            });
        }
    });

    it("should create and save a commit", async () => {
        tempDirectory = await fs.mkdtemp(
            path.join(os.tmpdir(), "gitcore-test-")
        );

        await initRepository(tempDirectory);

        await fs.writeFile(
            path.join(tempDirectory, "index.html"),
            "Hello GitCore"
        );

        await addFile("index.html", tempDirectory);

        const commit = await createCommit(
            "Initial commit",
            tempDirectory
        );

        expect(commit.message).toBe("Initial commit");
        expect(commit.id).toBeTruthy();
        expect(commit.parent).toBeNull();

        const savedCommit = await fs.readFile(
            path.join(tempDirectory, ".gitcore", "objects", `${commit.id}.json`),
            "utf-8"
        );

        expect(JSON.parse(savedCommit).id).toBe(commit.id);
    });

    it("should reject an empty commit message", async () => {
        tempDirectory = await fs.mkdtemp(
            path.join(os.tmpdir(), "gitcore-test-")
        );

        await initRepository(tempDirectory);

        await expect(
            createCommit("", tempDirectory)
        ).rejects.toThrow("Commit message cannot be empty.");
    });
});
