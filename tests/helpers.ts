import type { GitHub, Issue } from '../src/github.js';
import type { Config } from '../src/config.js';

export const config: Config = {
  commands: { test: 'npm test', preview: 'npm run preview', e2e: 'npm run e2e' },
  dataPaths: ['src/schema/**'],
  releaseFiles: ['deploy/**'],
  testPaths: ['checks/**'],
  lineEnabledAt: '2027-01-01T00:00:00Z',
  auditedAreas: ['Building'],
};

export const issue = (over: Partial<Issue> = {}): Issue => ({ number: 1, title: 't', body: '', author: 'rutkala', labels: [], createdAt: '2027-02-01T00:00:00Z', ...over });

export function fakeGitHub(start: Issue[] = []) {
  const issues = [...start];
  const comments: { id: number; issue: number; author: string; body: string }[] = [];
  const gh: GitHub = {
    getIssue: async (n) => issues.find((i) => i.number === n)!,
    listIssues: async () => issues,
    createIssue: async (title, body, labels) => {
      const number = issues.length + 1;
      issues.push(issue({ number, title, body, labels, author: 'line[bot]' }));
      return number;
    },
    setLabels: async (n, labels) => void (issues.find((i) => i.number === n)!.labels = labels),
    listComments: async (n) => comments.filter((c) => c.issue === n),
    addComment: async (n, body) => void comments.push({ id: comments.length + 1, issue: n, author: 'line[bot]', body }),
    updateComment: async (id, body) => void (comments.find((c) => c.id === id)!.body = body),
  };
  return { gh, issues, comments };
}
