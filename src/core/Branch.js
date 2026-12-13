export class Branch {
    constructor(name, commitId = null) {
        this.name = name;
        this.commitId = commitId;
    }

    updateCommit(commitId) {
        this.commitId = commitId;
    }
}