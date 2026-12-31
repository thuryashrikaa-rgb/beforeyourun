# BeforeYouRun · 0.1

Explore a shell command on sample data. Change one input and see which files or lines make it through each step.

Open index.html in a modern browser. No server, installation, API keys or network required.

## Two experiments

1. Choose Log cleanup. Change server.log from 191 to 192 hours and press Tab. The file becomes a deletion target. Select the -name step, then -mtime. Which files disappeared from the match set at each step?
2. Choose Count errors. Remove the middle sort stage, leaving one pipe between grep ERROR and uniq -c. Five lines now appear instead of two. Why? The counter only combines adjacent duplicates. Sorting brings them together.

## How the program thinks

Start with engine.js. Calling simulate(command, files) returns an ordered list of snapshots. The parser accepts a deliberately small command language. It reads flags and applies each operation immediately. There is no general shell interpreter or syntax tree yet.

In file mode, rows are indices into the sample array. Starting with [0,1,2,3,4], the pattern "*.log" gives [0,1,2,4]. The age check gives [0,2]. The final action sets a flag. Even the sample files stay intact so you can inspect earlier steps.

For +7 the inequality is floor(hours / 24) > 7. At 191 hours the floor is 7. At 192 hours it is 8. A strict comparison on complete periods explains the jump.

Inside matches(), prev[j] means the already processed pattern matches the first j characters of the filename. For a star there are two ways to succeed. Either it consumes nothing (prev[j]) or it consumes another character (next[j-1]). For a literal or question mark, consume one character from each side. We retain just two rows of the dynamic programming table. For a pattern of length m and a name of length n this takes O(mn) time and O(n) space.

In pipeline mode each snapshot holds text lines. Sorting a copy preserves the previous stage. Try replacing the copy with an in-place sort and predict which stage would change incorrectly.

Now read app.js. The input handler calls render(), which asks the engine for snapshots. The selected step controls the table while the summary always describes the entire command. Invalid input hides the prior preview. Text is displayed through textContent.

## Development

- Edit engine.js for rules, app.js for interactions, index.html for structure and style.css for appearance.
- With Node.js 20 or later run `node --test test.js`. No dependencies.
- Optional single-file export with Python 3.10+ using `python -X utf8 build.py`.
- To add a new operation, write examples for valid and unsupported input, implement the transformation and check that earlier snapshots are unchanged.

## Scope and limits

Only the sample folder and the separate eight-line fixture exist. File mode requires find . -type f, supports single-token quoted ASCII filename patterns with * and ?, signed or exact whole-day -mtime, and optional final -delete. Pipeline mode starts at cat access.log and supports simple literal grep words or quoted phrases, ASCII sort and uniq -c. No directories, shell expansions, links, permissions, redirects, exit statuses or real execution. A preview cannot establish that a command is safe.

## Next milestones

- Week 1 — collect misunderstood commands from learners and build test cases around their predictions.
- Week 2 — separate tokenization, validation and simulation. Add nested sample folders and editable sample log text.
- Week 3 — test with learners, improve keyboard navigation and explanations, and compare supported results to known fixtures.
- Week 4 — review scope, choose a license, prepare a 15-second demo and publish only after review.
