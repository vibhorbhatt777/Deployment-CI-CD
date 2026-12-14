# Deployment CI/CD with GitHub Actions

A beginner-friendly static website project that demonstrates CI/CD using GitHub Actions and GitHub Pages.

## Project structure

```text
deployment-git-actions/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── site/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
├── docs/
│   └── CI-CD-GUIDE.md
└── README.md
```

> Important: GitHub discovers workflow files only inside `.github/workflows/` (`workflows` is plural).

## What the workflow does

1. Starts when code is pushed to `main` or `staging`, or when started manually.
2. Checks out the repository.
3. Verifies that the HTML, CSS and JavaScript files exist.
4. Packages the `site/` directory as a Pages artifact.
5. Deploys the artifact to GitHub Pages.

## GitHub setup

1. Make the repository public if you are using GitHub Free and want to use GitHub Pages.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Open **Settings → Environments → github-pages**.
4. If deployment protection is set to selected branches, allow both `main` and `staging`.
5. Push your code and monitor the **Actions** tab.

## Push changes

```bash
git add .
git commit -m "Update website"
git push origin main
```

For staging:

```bash
git switch -c staging
# Make and save your changes
git add .
git commit -m "Update staging website"
git push -u origin staging
```

## Important deployment note

In the sample workflow, both branches deploy to the same GitHub Pages site and URL. A deployment from `staging` can therefore replace the version published from `main`. Use separate hosting targets or a separate deployment design if staging and production must remain independently available.

## Documentation

See [docs/CI-CD-GUIDE.md](docs/CI-CD-GUIDE.md) for the workflow YAML explanation, setup steps, branch strategy and troubleshooting.
