# MODELFORGE

**The Interactive Machine Learning Laboratory**

Explore Data. Train Models. Understand Intelligence.

Developed by Shreenivas Honnalli. This project includes 21 browser-based learning methods, 20 challenges, 42 quiz questions, a data studio, model comparisons, classroom presentations and 22 mathematics topics. Computation, storage and prediction run locally. The website requires no API key or application server.

## Publish the ZIP contents to GitHub Pages

1. Extract `MODELFORGE.zip`. In the extracted folder you should see `index.html`, `src`, `assets`, `manifest.json` and `sw.js` together.
2. Create or open a repository named `modelforge` under `shreenivas-19`. Choose a repository visibility that supports Pages on your plan.
3. Commit the **contents** of the extracted folder to the root of the `main` branch. Keep the names, letter case and folder structure intact. Include the empty `.nojekyll` file. The repository home should list `index.html` directly. Uploading only the ZIP will not create the site.
4. In the repository, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**. Choose `main` and `/(root)`. Save.
5. Wait for the Pages deployment to finish and use the address displayed by GitHub. The intended address is [https://shreenivas-19.github.io/modelforge/](https://shreenivas-19.github.io/modelforge/).
6. Open **Algorithms → Linear Regression**, play the run and refresh the page. The address should end with `/modelforge/#lab/linear-regression`. Try the next step with an arrow key.

The expected address is a deployment target. This archive does not publish to a GitHub account by itself. All runtime references are relative, so another repository name works as well.

[GitHub Pages entry files](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) · [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Preview locally

Open a terminal inside the extracted folder. With Python installed on Windows, run

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

On Linux or macOS, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [http://localhost:8000/](http://localhost:8000/). Press Ctrl+C in the terminal to stop the preview. Any static web server or editor with HTTP preview can also serve the website. Browsers may block JavaScript modules and workers when you double-click `index.html` as a local file.

To check a project subdirectory, put the site in a folder named `modelforge` and start the server from its parent. Visit [http://localhost:8000/modelforge/](http://localhost:8000/modelforge/).

## First lesson

1. Select **Start Learning** to see how a classifier learns the difference between apples and bananas. Swap one label and inspect the new centres.
2. Open **Classroom → Linear regression in five minutes**. Use Restart, then Next. Follow the line, residuals and training error. Type six study hours in the prediction form.
3. In **Dataset Studio**, choose **Practice cleaning**. Apply the settings, inspect the transformed rows and open a compatible lab.
4. In **Arena**, compare methods on the same split. Try ranking by F1 instead of accuracy.
5. Bookmark a lab, answer its quiz and use **Mark complete**. Save a backup in **Settings** before changing browsers.

## Development

The deployable site and readable source share this folder. There is no compilation or package installation step. The `tests` and `docs` folders are for maintainers. Visitors need only the six runtime entries listed below.

- `index.html`
- `assets/`
- `src/`
- `sw.js`
- `manifest.json`
- `.nojekyll`

After editing runtime files, use Node.js 22 or later from the project root.

```sh
node tests/cache.mjs
node --test --test-concurrency=1 tests/*.test.js
```

The first command rebuilds the service worker’s list of local assets and changes its version when the file contents change. Commit the updated `sw.js` with the corresponding files. A visitor with an older cached session can accept the update prompt, or close the old tabs and open the site again.

## Contents

- [Student and lecturer guide](docs/guide.md)
- [Implemented features and methods](docs/inventory.md)
- [Engineering and mathematical notes](docs/mathematics.md)
- [Known limitations](docs/limitations.md)
- [Validation report and reproduction steps](docs/validation.md)
- [Recorded automated test output](docs/test-results.txt)
- [Licences and dependencies](LICENSE)

