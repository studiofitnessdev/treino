# Task board

```sh
node tasks/board.mjs
```

Open <http://localhost:4321>. Drag cards between columns, click one to see its steps. It runs only on this computer and needs nothing installed besides Node.

The cards are plain text, and moving one on the board edits its file. Commit the files to save the progress.

| File | Cards |
|---|---|
| [`cards/1-foundation.md`](cards/1-foundation.md) | F: database, security, data import, shared parts |
| [`cards/2-student.md`](cards/2-student.md) | S: student app |
| [`cards/3-teacher.md`](cards/3-teacher.md) | T: teacher panel |
| [`cards/4-launch.md`](cards/4-launch.md) | L: GitHub Pages, backups, trial and switch over |

## Card format
```
## S-05 · Hoje
status: todo          todo, doing, review or done
labels: needs design  optional
needs: S-04, S-06     cards that must be done first
size: M               S, M or L

Text and "- [ ] steps".
```

Labels: **owner** needs the gym owner, **decision** has something to decide, **needs design** isn't in the prototypes yet, **only if needed** may never be done.
