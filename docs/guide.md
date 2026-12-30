# Student and lecturer guide

## Read one model from start to finish

Each lab opens with a fitted example. **Restart** goes to the first recorded state. **Play** starts from that state if the end is already visible. Pause, step backwards or forwards, or drag the timeline to compare two frames. A chart frame can represent a pass, a tree, a merge, a neighbourhood, one selected feature or another meaningful event. The caption identifies it.

**Train** computes a new run and then animates it. **Fit instantly** jumps to the selected result. Some sliders refit automatically after a short pause. For numeric boxes and selection menus, press **Train** or **Fit instantly** when ready. **Cancel** terminates the current worker. **Reset** restores the lab’s starting data and settings. A direct fit has just one recorded state. For PCA and hierarchical clustering, playback stops at the requested component or cluster count. The scrubber can explore later states.

Select **Inside** for the equation and the calculations. **Results** shows errors, class counts or a trace table. **Data** lists the original rows, split and current prediction for tabular examples. **Learn** switches explanation level. **Quiz** stores the highest score for that lab. **Python** shows a separate example you can copy. All live predictions and scores come from the browser implementation.

Use the star to add a favourite. Use **Mark complete** when ready. Your progress reflects what you choose to mark. **Settings** exports and restores progress as JSON. The **Experiment** button exports a different JSON file containing the current model settings, input data when customised, selected frame and supported query information. Import that file from the same lab to recalculate the run. The training time can change between runs.

## Five-minute classroom demonstration

| Time | Activity |
| --- | --- |
| First minute | Open Classroom and choose the linear regression preset. Ask the class to estimate marks after six hours of study. |
| Second minute | Rewind. Advance one frame at a time and show how the vertical errors change. |
| Third minute | Turn on QR fit. Play the gradient steps. Compare the two lines and check test MAE. |
| Fourth minute | Enter six hours under Try a prediction. Add an outlier and repeat. Discuss how a point far from the trend affects the line. |
| Last minute | Ask what could go wrong with a prediction at twenty hours. Look at the training range and open the quiz. |

Open **Classroom** before selecting a demonstration for high contrast, larger diagrams and half-speed playback. The full-screen button expands the page. The plot’s expand control focuses on the visualization. Press Escape to exit browser fullscreen. Select **Exit class** to return to normal presentation.

| Shortcut | Action |
| --- | --- |
| Ctrl+K or Cmd+K | Search lessons, methods and tools |
| Space | Play or pause the active lab |
| Left or right arrow | Previous or next recorded state |
| Home or End | Jump to the first or last available frame |

Playback shortcuts work outside form fields and interactive controls. Press Tab to move through controls. On a narrow screen, scroll below the plot to change settings.

## Try your own data

- In **Dataset Studio**, select an example, number of observations, seed and noise. Choose **Generate**. Click inside the plot to add a point. Use **Move** to drag an existing point and **Delete** to remove it. Change colours or create an imbalanced set by adding many points to one class. For a regression plot the vertical coordinate is the target.
- Select a compatible destination and choose **Use dataset**. In a lab, **Edit rows** supports numeric additions and deletions on editable examples. For a plane, switch to 2D to use the pointer. Other features in a 2D prediction slice stay at the probe values.
- In a classification lab, **Probe** places a query. Filled symbols are training rows and hollow symbols are test rows. A square and a circle distinguish the first two classes. The query is marked with a question mark. Standardization can move the boundary because distances depend on units.
- In K-Means, select **Centres**, drag a numbered centre and play the run. In DBSCAN choose **Inspect** and click a point to count its neighbours. In the tree labs, enter a new prediction and look at its highlighted path under **Inside**.
- In the CNN lab, draw on the 8 × 8 grid. Click a lit pixel to clear it or use intensity zero as an eraser. Try Blur and a vertical edge filter on the same image. Step the orange window. The lower classifier uses its own learned bank of filters.
- In the grid world, select a brush and click a cell. Move the start or goal by placing it on another open cell. A blocked goal stops training with an explanation. Remove a wall or reset. Arrow glyphs represent preferred actions, and an outline represents the greedy route.

## CSV workflow

Use UTF-8 text, comma delimiters, unique column headings and 3–300 observations. The following example can be saved as a CSV.

```csv
Hours,Attendance,Section,Marks
2,65,A,40
4,78,B,58
6,92,A,76
5,82,A,65
8,95,B,89
3,71,B,50
7,90,A,82
1,62,B,30
```

Choose **Open CSV** and select the file. Confirm the target, input columns, task, categorical fields, missing-value rule, encoding and scale. Use **Apply to Studio**, read the notes and inspect the table. For regression with an intercept, including every indicator for a category can make the columns linearly dependent. Choose fewer features or a model that tolerates redundant columns. For a clustering experiment leave Studio scaling at None and choose the scaling inside the destination lab.

Uploaded files are read locally. Experiment JSON can contain your original rows. Keep personal data out of shared examples. Use synthetic or anonymized classroom data. CSV export prefixes spreadsheet-sensitive text with an apostrophe. Choose dataset JSON to preserve the numeric arrays and split metadata.

