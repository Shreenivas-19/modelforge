# Implementation inventory

## Algorithm catalogue

The table lists 21 live laboratories. Append the route to the site address. The animations use recorded steps from a seeded computation. Every lab has an explanation, an equation, a quiz with two questions, a copyable Python example and experiment export.

### Supervised

**Linear Regression** · #lab/linear-regression

Pick a slope and intercept. Each dashed line is an error. Square the errors, average them and adjust both values downhill. QR gives the least-squares answer directly.

**Multiple Linear Regression** · #lab/multiple-linear-regression

Form a row [1, x₁, x₂, …]. Multiply each entry by its coefficient and add. Compare slopes in the same units, or standardize first.

**Polynomial Regression** · #lab/polynomial-regression

Create columns for powers of one input and fit their coefficients with QR. Compare training and held-out error as degree rises.

**Logistic Regression** · #lab/logistic-regression

Calculate a linear score z and squeeze it between 0 and 1 with a sigmoid. Penalize confident mistakes using cross-entropy. The threshold changes decisions without changing probabilities.

**K-Nearest Neighbors** · #lab/knn

Measure the distance to every training fruit. Sort from nearest to farthest and vote among the first K. Equal vote counts use the closest tied class. Equal distances keep the training order.

**Decision Tree** · #lab/decision-tree

Try midpoints between distinct sorted values. Choose the largest decrease in weighted child impurity. A leaf predicts the class with the highest count.

**Random Forest** · #lab/random-forest

Draw n rows with replacement for each tree. At each split, examine a random subset of columns. Take the most frequent vote, breaking ties by class order.

**Naive Bayes** · #lab/naive-bayes

Estimate prior class frequencies. For numeric inputs estimate a mean and variance per feature and class. For text, count tokens with smoothing. Add log scores and normalize.

**Support Vector Machine** · #lab/svm

Seek a small weight norm while penalizing margin violations. The solver updates pairs of dual coefficients. Circled training points have positive dual weights.

### Unsupervised

**K-Means** · #lab/k-means

Start with K centres. Assign each row to its closest centre and recompute each mean. Empty groups keep their last centre. Stop when assignments repeat.

**Hierarchical Clustering** · #lab/hierarchical-clustering

Begin with singleton clusters. Merge the nearest pair. Linkage uses the smallest, largest or mean cross-group distance. Read merge height on the dendrogram.

**DBSCAN** · #lab/dbscan

Count all points within ε, including the point itself. Core points have at least the minimum count. Expand through core points and attach reachable border points.

**Principal Component Analysis** · #lab/pca

Centre each feature. Build the covariance matrix and sort its orthogonal eigenvectors by eigenvalue. Project along the leading directions.

### Reinforcement

**Q-Learning** · #lab/q-learning

Choose a random move with probability ε, otherwise a best known move. Blend the current estimate with the reward and the best discounted next estimate.

### Deep learning

**Perceptron** · #lab/perceptron

Predict 1 when the score is nonnegative. For a mistake, move the weights toward the correct class. Apply the same rule to a constant input for the bias.

**Artificial Neural Network** · #lab/neural-network

Pass each input through weighted sums and activations. Compare the output to the label. Backpropagate derivatives and average gradients in each mini-batch.

**Convolutional Neural Network** · #lab/cnn

Multiply each patch by a kernel, sum, apply ReLU and pool 2 × 2 blocks. Flatten the pooled features and train a dense output. Gradients update the shared filters too.

**Recurrent Neural Network** · #lab/rnn

Update the hidden vector with shared weights. Predict from its final state. Backpropagation through time adds contributions from each earlier use of those weights.

### Optimization

**Gradient Descent** · #lab/gradient-descent

Calculate both partial derivatives of the loss. Subtract the learning rate times the gradient. Repeat from the new position.

**Stochastic Gradient Descent** · #lab/sgd

Shuffle samples each epoch. Use the average gradient of each current batch. Each sample adds a fixed linear tilt to the selected loss, with average tilt zero.

**Adam Optimizer** · #lab/adam

Smooth gradients in m and squares in v. Divide by 1−βᵗ to correct zero initialization. Use the same sampled gradients as SGD at each method’s own position.

## Workspaces

| Route | Main interactions |
| --- | --- |
| #home | Six selectable illustrations, featured models, category filter, personal learning path, recently visited labs and experiments |
| #algorithms | Searchable, filterable lab catalogue |
| #fundamentals | Six-stage nearest-centre fruit exercise with editable labels and prediction |
| #studio | Generate points, place, move, delete, change colours, introduce noise, export CSV and JSON, move data to another lab |
| #preprocess | Practice CSV, feature and target selection, missing cells, duplicate detection, encoding, scaling, outlier counts, split and preview |
| #evaluation | Editable 2–4 class confusion matrix, precision, recall, F1, macro scores, threshold and ROC experiment, regression errors |
| #fit | Three synchronized curves, noise and degree controls, held-out and five-fold comparison |
| #arena | Seven classifier choices, four regression methods across compatible feature counts, three clustering methods and selectable rankings |
| #challenges | 20 tasks with starting configurations, hints and programmatic checks |
| #math | 22 accessible concept cards, a vector calculator and links to related labs |
| #classroom | Seven lecturer demonstrations, large type, high contrast, slower playback and fullscreen |
| #progress | Favourites, scores, recent visits, recommended lessons and completion |
| #settings | Display, motion, contrast, quality and local progress backup |

## Synthetic datasets

The tabular datasets are generated by code in src/data.js. The Naive Bayes corpus is in src/supervised.js. CNN and RNN training examples and drawing presets are in src/deep.js. Optimization uses generated sample gradients. The maze is defined by the controls and board state.

| Key | Example | Target family |
| --- | --- | --- |
| marks | Study hours → marks | reg |
| attendance | Attendance & study | reg |
| housing | House prices | reg |
| power | Electricity use | reg |
| rain | Rainfall & yield | reg |
| sales | Price & sales | reg |
| line | Straight line | reg |
| curve | Curved relationship | reg |
| wave | Noisy wave | reg |
| fruit | Apples & bananas | class |
| pass | Student performance | class |
| cricket | Play cricket? | class |
| blobs | Separated classes | class |
| mix | Overlapping classes | class |
| xor | XOR quadrants | class |
| rings | Concentric circles | class |
| moons | Two crescents | class |
| random | Random labels | class |
| rare | Imbalanced classes | class |
| triad | Three classes | class |
| customers | Customer groups | cluster |
| cloud | Gaussian clusters | cluster |
| tilt | Correlated features | cluster |
| space | Three dimensions | cluster |
| AND | AND gate | gate |
| OR | OR gate | gate |
| NOT | NOT gate | gate |
| XOR | XOR gate | gate |

## Challenge catalogue

- **Predict exam marks** · #challenge/0 · Reduce test MAE below 5 marks.
- **Classify apples and bananas** · #challenge/1 · Get at least 90% test accuracy.
- **Separate overlapping groups** · #challenge/2 · Reach 70% accuracy on the test split.
- **Spot a spam message** · #challenge/3 · Enter a message with two or more known terms and at least 90% spam probability in Text lab.
- **Tune the neighbour count** · #challenge/4 · Match the highest test accuracy among K = 1, 3, 5, 7, 9.
- **Rescue a weak fit** · #challenge/5 · Use gradient descent to achieve training R² above 0.90.
- **Will we play cricket?** · #challenge/6 · Use two or more levels to reach 85% test accuracy.
- **Cluster customers** · #challenge/7 · Find three groups with silhouette above 0.5.
- **Find unusual samples** · #challenge/8 · Label some points as noise while keeping at least two groups.
- **Tame an overfit curve** · #challenge/9 · Get test MSE below 0.4 using at most three powers.
- **Solve XOR** · #challenge/10 · Reach 100% on the four gate rows.
- **Improve precision** · #challenge/11 · Reach 90% precision while retaining at least 50% recall.
- **Stop oscillation** · #challenge/12 · Finish the valley with loss below 0.1.
- **Learn the maze** · #challenge/13 · Reach the goal along the greedy path.
- **Find the elbow** · #challenge/14 · Find the strongest bend using the largest drop in successive WCSS improvements.
- **Recognise drawn strokes** · #challenge/15 · Get at least 90% test accuracy distinguishing synthetic horizontal and vertical lines.
- **One tree or many?** · #challenge/16 · Compare at least seven trees to one tree and match or improve test accuracy.
- **Compress the cloud** · #challenge/17 · Keep above 90% variance with only one component.
- **Predict the next signal** · #challenge/18 · Reach a test MSE below 0.01.
- **Put features on equal terms** · #challenge/19 · Use Z-score scaling and reach 75% test accuracy.

## Source map

| Files in src | Responsibilities |
| --- | --- |
| app.js, art.js, ui.js, main.css | Routing, catalogue, illustrations, browser settings, common elements and visual design |
| catalog.js, base.js, data.js | Model definitions, option schema, numerical building blocks, synthetic data, CSV and train-only transformations |
| engine.js, worker.js | Validation, dispatch, metrics, snapshots and worker messages |
| supervised.js, cluster.js | Supervised models, class scores, clustering and eigenvector projection |
| deep.js, agents.js | Trainable neural networks, convolution, BPTT, Q-learning and optimizers |
| lab.js, plot.js, special.js, inspect.js | Experiment state, Canvas and SVG, replay controls, interactive diagrams, metrics and calculations |
| studio.js, evaluate.js | Local file workflow, visual dataset editing, model comparisons, evaluation and degree sweeps |
| learn.js, lessons.js, challenges.js, python.js | Teaching content, assessments, tasks and reference implementations |

To add a method, register its settings in catalog.js, implement the numerical routine and add its dispatcher and prediction rule in engine.js. Return a model snapshot and a caption for each meaningful frame. Add its diagram and parameter display, then a lesson, quiz, Python reference, known-answer tests and a browser check. Refresh the offline cache list after edits.
