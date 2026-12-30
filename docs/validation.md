# Validation report

## Results

| Check | Observed result |
| --- | --- |
| Node.js v24.24.0 automated suite | 63 passed, 0 failed, 0 skipped |
| Built-in dataset combinations | 186 model and dataset pairs computed using bounded test settings |
| Challenge coverage | All 20 had at least one verified solution |
| Chromium integration suite under /modelforge/ | 755 checks, 0 failures in the corrected run |
| Responsive checks | 1280, 768, 390 and 360 CSS pixels |
| Offline file tests | 33 local cache entries checked under a project subpath, including JavaScript, CSS, fonts and the manifest |
| Cache replacement | Observed an update notification, used Update and reload, then verified the revised page loaded |
| Stopped-server test | Reloaded the direct linear regression route, trained with 25 epochs, entered six hours and obtained 60.575 marks on the default synthetic example. The home catalogue also loaded |
| Python study examples | All 21 compiled to Python bytecode. The 19 examples without PyTorch executed locally. CNN and RNN Python execution was not checked because PyTorch was unavailable |

The recorded runner output is in [test-results.txt](test-results.txt). The corrected Chromium run produced no application errors or warnings in the observed console. Browser extension diagnostics were excluded.

## What the tests cover

- Known-answer arithmetic, matrix products, distances, symmetric eigenpairs, regression coefficients and rank rejection, confusion matrices, undefined ratios, tied scores, ROC-AUC, tree impurity, KNN voting and SVM margin coefficients.
- Training-only preprocessing, seed reproducibility, disjoint test sets, consistent Arena inputs, finite recorded values, non-default activation and sequence modes, known clustering outcomes, loss gradients, optimizer steps and terminal Q targets.
- Numerical finite differences for representative ANN, CNN and RNN gradients. Default neural-network examples reduced training loss. All 21 JavaScript laboratories ran independently of optional Python packages.
- Every lab opened in Chromium. Browser checks exercised available forward and backward stepping, input changes, model fitting, supported predictions, resetting, inspector tabs, quiz scoring, Python display and general navigation. The test opened every challenge and asked for computed feedback.
- Targeted flows covered manual weights, row additions and removal, changing the CNN window, an RNN test sequence, editing maze cells, tracing a neural signal, entering text, local CSV import, JSON dataset and experiment round trips, progress backup and restore, all three Arena tasks, threshold and matrix editing, changing theme, keyboard stepping, search and cancellation. The file checks use generated local files in the test harness.
- The responsive suite checked all main workspaces and a representative set of 15 labs at each width for horizontal page overflow. Wide tables and tree diagrams intentionally scroll inside their own containers.

The initial tests exposed an incorrect QR back substitution index, parameter defaults equal to a lower bound, an optimizer run without sample updates, a reward on a blocked move and an RNN panel that tried to read a classifier score. These issues were fixed and covered by later tests. The browser harness now waits for the requested route before reading the next set of controls.

## Reproduce the tests

Use a clean copy with Node.js 22 or later. Run the following commands from the deployment root.

```sh
node tests/cache.mjs
node --test --test-concurrency=1 tests/*.test.js
node tests/prepare-browser.mjs
```

The last command creates a separate temporary folder containing a local test harness and a copy of the site inside `modelforge/`. Change to that temporary folder and serve it locally, for example with `python3 -m http.server 8000 --bind 127.0.0.1`. Use an **isolated browser profile** because the tests exercise progress reset and import. Open the server root, select **Run checks** and keep the tab active until the final count appears. The page uses the same origin for its test frame. The harness is stored as a plain text file in the ZIP to keep it outside normal app navigation.

For an offline check, open the standalone site on localhost, wait for the footer to show Offline ready, navigate to a lab and stop the server. Reload, make a prediction and change a parameter. For the cache update test, restart the server, change a visible string in a test copy, run the cache command and reload. Accept the update when prompted and confirm the string changed.

## Remaining verification limits

The Pages-like subdirectory was tested locally. No deployment to a live GitHub account was performed. Tests used Chromium. Safari, Firefox, physical phones, projector hardware, device-specific installation, assistive technology and every possible custom input were not independently verified. The automated checks sample real interactions and cannot guarantee that all environments are error-free.

