import { Branch } from './Branch.js';
import { Commit } from './Commit.js';

export class Repository {
    constructor(name) {
        this.name = name; 
        this.commits = new Map();
        this.branches = new Map();

        const MainBranch = new Branch('main');

        this.branches.set('main', MainBranch);
        this.currentBranch = 'main';
        this.stagingArea = {};
    }

    addFile(fileName, content) {
        this.stagingArea[fileName] = content;
    }

    createCommit(message) {
        const branch = this.branches.get(this.currentBranch);
        const commit = new Commit(message, this.stagingArea, branch.commitId);

        this.commits.set(commit.id, commit);
        branch.updateCommit(commit.id);
        this.stagingArea = {};

        return commit;

    }
    getHistory() {
        const branch = this.branches.get(this.currentBranch);
        const history = [];

        let commitId = branch.commitId;
        while (commitId) {
            const commit = this.commits.get(commitId);
            if(!commit) break;
            history.push(commit);
            commitId = commit.parent;
        }
        return history;
    }
}