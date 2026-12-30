# How the calculations work

## Data, scaling and evaluation

The default supervised experiments use a seeded, shuffled train/test split. For classification, the splitter shuffles inside each class before combining the two partitions. A singleton class stays in training. A manually loaded CSV retains its chosen split. Gate truth tables use every row as a learning exercise. Their displayed scores describe the truth table only. Unsupervised methods ignore labels and work on the complete input cloud.

For each selected feature, Z-score scaling subtracts the training mean and divides by the population standard deviation. Min-max scaling subtracts the training minimum and divides by the training range. Constant columns use a denominator of one. The exact same offset and divisor apply to the test samples and prediction form. Plot coordinates are mapped back into input units. When Studio has already transformed a CSV, “input units” in the receiving lab refer to the transformed table.

CSV preprocessing drops missing targets, optionally removes duplicate selected rows and then reserves test rows. Numeric fill values are training means. Categorical fill values use the most frequent observed training value. One-hot and ordinal encodings learn the vocabulary from training rows. A category first seen at test time maps to an all-zero vector or to −1. Outlier counts compare numeric values to the training mean and standard deviation before scaling. They are advisory.

With residual e = y − ŷ, MAE = mean |e|, MSE = mean e², RMSE = √MSE and R² = 1 − Σe² / Σ(y − ȳ)². A constant target gives undefined R². For actual classes on rows and predictions on columns, the diagonal contains correct counts. Precision divides true positives by predicted positives. Recall divides true positives by actual positives. F1 uses 2TP / (2TP + FP + FN). Undefined ratios are shown as dashes. The macro average is undefined if a constituent is undefined. Binary summaries treat the second listed class as positive.

ROC points are formed by descending score, advancing together for tied scores. AUC is the trapezoidal area. A held-out set missing either class has no defined ROC-AUC. Scores can be probabilities, vote fractions, class proportions or SVM decision values. A ranking score need not be a calibrated probability.

## Supervised models

- Regression uses a leading column of ones. For gradient descent, the update subtracts η times 2Xᵀ(Xb − y)/n. Householder QR acts on the augmented matrix and solves the triangular system by back substitution. A small pivot or insufficient rows stops the direct solve. The polynomial lab builds powers of a single input. Its degree sweep standardizes on each fold’s training rows and recomputes every fit. The held-out test rows are excluded from the five validation folds.
- Logistic regression uses a clipped sigmoid evaluation and mean cross-entropy gradients. Threshold changes affect the predicted label. The decision line has score log(t / (1−t)). KNN uses Euclidean or Manhattan distance. Votes tie in favour of the closest tied class. The training row order breaks equal-distance ties.
- Tree candidates lie halfway between adjacent distinct feature values. Child impurity is weighted by row count. Forests draw a bootstrap sample per tree and randomly choose features for each internal node. Majority ties select the earliest class. The baseline tree uses the same training rows, depth and impurity setting without bootstrap sampling.
- Gaussian Naive Bayes uses population variances floored at 10⁻⁸, adds log densities and uses a normalized exponential after subtracting the largest log score. Text classification counts lowercase English word and digit tokens, ignores absent vocabulary entries and applies additive smoothing to known words.
- The soft-margin linear SVM maximizes the dual Σαᵢ − ½‖Σαᵢyᵢxᵢ‖² with labels ±1. A pair update changes αᵢ by yᵢs and αⱼ by −yⱼs, so the equality constraint is preserved. It clips the exact one-dimensional optimum to the box constraints. The bias comes from free support vectors or the midpoint of the feasible bounds. The trace reports dual gain and the plot reports mean hinge loss.

## Clustering and PCA

- Lloyd updates alternate assignments with group means. Empty clusters retain their previous centres. K-Means++ weights a candidate by squared distance to the nearest existing centre. Elbow points are separate seeded fits.
- Agglomerative clustering updates the pairwise distance table after each merge. Single and complete linkage use the minimum and maximum. Average linkage weights the old group distances by the two group sizes. A requested cut through equal merge heights can differ from an exact K cut.
- DBSCAN counts each point itself. It expands neighbourhoods only from core points. A temporary noise point may later become a border point. The silhouette statistic uses Euclidean distances and excludes negative labels. A singleton contributes zero. Fewer than two groups, or one group per retained example, gives an undefined score.
- PCA centres the input and uses sample covariance XᵀX / (n−1). Jacobi rotations diagonalize the small symmetric matrix. Eigenvectors are ordered by descending eigenvalue. The reconstruction keeps k components and adds the mean back. An eigenvector’s sign can flip without changing its direction. With repeated eigenvalues, the basis inside a tied subspace is not unique.

## Neural networks and reinforcement learning

The perceptron predicts 1 at a nonnegative score. It applies η(y−ŷ) to the bias and η(y−ŷ)x to the weights. The ANN uses mini-batches and dense layers. Hidden activations are sigmoid, tanh or ReLU. Regression has a linear readout. Binary classification can use a sigmoid or two softmax logits. Multiclass uses softmax. Output errors are differentiated through each hidden layer. The regression objective for the gradient is half squared error, while the dashboard reports full MSE. Averaged ANN gradient components are clipped to ±10.

The CNN uses valid 3 × 3 cross-correlation, ReLU, stride-two pooling, flattening and one dense sigmoid. Gradients flow back to three shared kernels. Average pooling divides the gradient across four sites. Max pooling routes it to the first selected maximum. Online gradient components are clipped to ±3. The manual filter is a separate calculation on the drawing canvas.

The RNN uses hₜ = tanh(Uhₜ₋₁ + wxₜ + b) with h₀ = 0 and a linear readout. Backpropagation through time begins at the last readout, applies the derivative of tanh and accumulates recurrent, input and bias gradients across all time steps. Each gradient component is clipped to ±1. Earlier readouts are illustrations of the shared output map.

Q-learning uses the one-step target r + γ max Q(s′, a′) for a nonterminal transition and r at the goal. Each episode starts at the designated start cell. The episode length is capped at four times the number of cells. Timeout truncation is separate from the terminal state. A reachability search rejects sealed goals. Greedy visualization stops on a repeated cell. During training, ties between best actions break randomly using the seeded generator.

## Optimization and timing

The gradients for the four surfaces come from the losses below.

| Surface | J(x,y) | Gradient |
| --- | --- | --- |
| Bowl | (x² + y²)/2 | (x, y) |
| Valley | 0.08x² + 4y² | (0.16x, 8y) |
| Plateau | (x⁴ + y⁴)/32 | (x³/8, y³/8) |
| Ripples | 0.12(x²+y²) + 2 − cos(2x) − cos(2y) | (0.24x + 2sin(2x), 0.24y + 2sin(2y)) |

For the batch comparison, sample i contributes J(x,y) + aᵢx + bᵢy. The two tilt columns have zero sample mean. All methods therefore optimize the same mean loss. The SGD panel compares passes over the same shuffled rows. Adam compares equal update counts and shows how many rows each method used. It computes the first and second exponential moments, corrects them by dividing by 1−βᵗ and divides the corrected first moment by the square root of the corrected second moment plus ε.

Run time is measured with performance.now() inside the worker. It includes preprocessing, fitting, snapshots and computed diagnostics. It excludes drawing and the browser’s worker startup cost. Test prediction timing averages 12 calls over the same held-out rows. Timings are illustrative. The plotted trajectory follows real updates. Display limits can clip a diverging path.

