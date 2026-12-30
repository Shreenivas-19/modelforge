# Known limits and interpretation

## Teaching scope

- All built-in examples are synthetic, including marks, house prices, fruit, customer groups, cricket, image patterns and spam. No model is intended for consequential decisions. Small differences in one split do not establish which algorithm is best.
- The plot uses the first two features for classification or clustering, and the first input and target for a 2D regression view. Remaining features use the prediction form’s values for a model slice. Points themselves may have different values in those dimensions. Two points can overlap even if their full feature vectors differ. The non-linear decision background samples a finite grid. Exact probe predictions use the full model.
- The 3D views use rotated mathematical projections rendered on Canvas. Rotation uses a slider. Surface starting points are set in the 2D view or by entering coordinates. Large loss values and predictions outside the visible domain can leave the plot. Inspect the numeric values. The illustrated homepage scenes and card diagrams are concept previews.
- Manual weights set the initial state of linear, multiple, logistic and perceptron models. Preview selects frame zero. Direct least squares gives a single fitted state. The fitting comparison uses three degree choices on the same rows. The quadratic example has a known quadratic generating trend. A higher degree is an overfit candidate, not a guaranteed failure. The effect of training duration is explored in the iterative regression lab. The polynomial sweep omits cross-validation for previously preprocessed CSV data.
- The KNN timeline grows the vote from one neighbour to K. Tree steps expose complete depth levels, and forest steps add one tree at a time. The candidate table shows up to eight high-gain root thresholds. The tree view scrolls for wide examples. Numeric thresholds use the model’s scaled units.
- ANN input width follows the feature selection. Output width follows the task, class count and chosen compatible output. The CNN’s trainable data contains horizontal and vertical strokes. The drawing grid also offers hand-designed digits and shapes for experimenting with filters. These are outside the two training classes. RNN symbol and number tasks use scalar encoding and a final real-valued prediction. The text model has a fixed 16-message vocabulary corpus.
- Q-learning records each move in the first and last episodes and the last transition of every intervening episode. Intermediate replay is sampled intentionally. Large repeated bonuses can make an agent favour a loop. Base terrain has a small step cost. Repeated moves into walls receive a larger cost.
- The Arena compares compatible built-in examples. Two-feature regression compares multiple linear regression and the ANN, while single-feature examples compare linear, polynomial and neural fits. It does not provide a single ranking across unrelated task types. Hyperparameter tuning against a displayed test set is a classroom exercise. Use a fresh, untouched final set to assess a tuned real-world model.

## Limits that keep the page usable

| Item | Limit |
| --- | --- |
| Generated samples in most labs | 8–240 |
| Studio tables | Up to 300 rows and 12 features after encoding |
| CSV | 3–300 records, 2–30 original headings, 600,000 characters, 1 MB picker cap |
| Classification | 2–8 labels, binary only for logistic, linear SVM and perceptron |
| Polynomial degree | 1–9, subject to rank and sample size |
| Hierarchical clustering | 65 rows |
| Tree and forest | Maximum depth 7, up to 25 trees |
| Neural network | Up to three hidden layers with at most 12, 10 and 10 units |
| CNN and RNN | 24–120 examples and up to 45 epochs |
| RNN | 2–14 time steps and 1–10 hidden units |
| Q-Learning | 4 × 4 to 9 × 9 grid, up to 500 episodes |
| Worker lifetime | 45 seconds per training request or Arena batch |

The site runs a bounded calculation in a worker before playback. Cancel stops the worker. Pause stops playback. The next and previous controls inspect saved states. A long ANN run records a subset of the epochs. Timing resolution, processor speed and browser memory vary between devices. Quality settings affect rendering detail. Typing a setting can leave the previous result visible until the next run.

## Files, browsers and accessibility

- The app uses browser-native ES modules, module workers, Canvas 2D, SVG and local storage. An HTTP origin is needed for development. Offline caching needs a successful first visit over HTTPS or localhost. Browser storage can be cleared or evicted. Private browsing can restrict persistence. Updates require a connection.
- Every GitHub Pages project under the same user domain shares the browser origin. This project uses its own storage key and a service-worker cache scoped to its project path. It provides no accounts, online synchronization or backend. Python examples are reference material only. They can use third-party packages installed separately on a learner’s machine.
- Experiment files are versioned browser input configurations, not serialized models for Python. Restore a file using its originating lab. The manual CNN brush selection, highlighted cell, camera angle, speed, text draft and open panel are session UI state. Challenge completion is part of progress.
- Form fields, replay controls, tables, readable summaries and labels support keyboard use. Dragging positions on canvas and freehand brush paths are pointer interactions. Native fullscreen and screen-reader behaviour vary by device. See the validation report for the tested environment.

