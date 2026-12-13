
import { describe, it, expect } from "vitest";
import { Repository } from "../src/core/Repository.js";

describe("Repository", () => {

    it("should initialize a repository", () => {
        const repo = new Repository("test-project");

        expect(repo.name).toBe("test-project");
        expect(repo.currentBranch).toBe("main");
        expect(repo.branches.has("main")).toBe(true);
    });

    it("should stage files", () => {
        const repo = new Repository("test-project");

        repo.addFile("index.html", "<h1>Hello</h1>");

        expect(repo.stagingArea["index.html"]).toBe("<h1>Hello</h1>");
    });

    it("should create a commit", () => {
        const repo = new Repository("test-project");

        repo.addFile("index.html", "<h1>Hello</h1>");

        const commit = repo.createCommit("Initial commit");

        expect(commit.message).toBe("Initial commit");
        expect(commit.parent).toBeNull();
        expect(repo.commits.has(commit.id)).toBe(true);
        expect(repo.stagingArea).toEqual({});
    });

    it("should link commits together", () => {
        const repo = new Repository("test-project");

        repo.addFile("index.html", "Version 1");
        const firstCommit = repo.createCommit("First commit");

        repo.addFile("index.html", "Version 2");
        const secondCommit = repo.createCommit("Second commit");

        expect(secondCommit.parent).toBe(firstCommit.id);
    });

    it("should return commit history", () => {
        const repo = new Repository("test-project");

        repo.addFile("file.txt", "Version 1");
        repo.createCommit("First commit");

        repo.addFile("file.txt", "Version 2");
        repo.createCommit("Second commit");

        const history = repo.getHistory();

        expect(history).toHaveLength(2);
        expect(history[0].message).toBe("Second commit");
        expect(history[1].message).toBe("First commit");
    });

});
