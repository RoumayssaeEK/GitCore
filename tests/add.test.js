import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { initRepository } from "../src/commands/init.js";
import { addFile } from "../src/commands/add.js";

describe("Add command", () => {
    let tempDirectory;

    afterEach(async () => {
        if (tempDirectory) {
            await fs.rm(tempDirectory, {
                recursive: true,
                force: true
            });
        }
    });

    it("should add a file to the staging area", async () => {
        tempDirectory = await fs.mkdtemp(
            path.join(os.tmpdir(), "gitcore-test-")
        );

        await initRepository(tempDirectory);

        await fs.writeFile(
            path.join(tempDirectory, "index.html"),
            "Hello GitCore"
        );

        await addFile("index.html", tempDirectory);

        const staging = JSON.parse(
            await fs.readFile(
                path.join(tempDirectory, ".gitcore", "staging.json"),
                "utf-8"
            )
        );

        expect(staging["index.html"]).toBe("Hello GitCore");
    });
});
