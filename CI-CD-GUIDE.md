# CI/CD Guide: GitHub Actions and GitHub Pages

This guide explains the sample project, its workflow YAML, how to deploy `main` and `staging`, and how to troubleshoot the errors encountered while setting it up.

## 1. Project structure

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

- `.github/workflows/deploy.yml`: GitHub Actions workflow definition.
- `site/index.html`: page structure and content.
- `site/css/style.css`: page styling and responsive layout.
- `site/js/script.js`: browser-side interaction.
- `README.md`: short project overview.
- `docs/CI-CD-GUIDE.md`: this detailed setup and learning guide.

**Folder-name requirement:** the directory must be `.github/workflows/`. The name is plural. A `.github/workflow/` directory will not be discovered as a GitHub Actions workflow directory.

## 2. Sample workflow YAML

The following workflow runs for pushes to `main` and `staging`, and can also be started manually. It validates the static site, uploads it as a Pages artifact, and deploys it.

```yaml
# Name shown in the GitHub Actions tab.
name: Deploy Website using GitHub Actions

# Events that start this workflow.
on:
  # Run automatically when either branch receives a push.
  push:
    branches:
      - main
      - staging

  # Add a manual "Run workflow" option in the Actions tab.
  workflow_dispatch:

# Minimum permissions required by the Pages deployment.
permissions:
  contents: read   # Read repository files during checkout.
  pages: write     # Publish a GitHub Pages deployment.
  id-token: write  # Request the identity token used by Pages deployment.

# Avoid overlapping Pages deployments.
concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  # CI job: check and package the website.
  build:
    runs-on: ubuntu-latest  # GitHub-hosted Ubuntu runner.

    steps:
      # Download the repository source onto the runner.
      - name: Checkout Repository
        uses: actions/checkout@v6

      # Basic validation: confirm that the expected files exist.
      - name: Validate Website Files
        run: |
          test -f site/index.html
          test -f site/css/style.css
          test -f site/js/script.js
          echo "All website files are present."

      # Prepare the repository for GitHub Pages deployment.
      - name: Configure GitHub Pages
        uses: actions/configure-pages@v5

      # Package the site directory as the Pages deployment artifact.
      - name: Upload Website Artifact
        uses: actions/upload-pages-artifact@v4
        with:
          path: ./site

  # CD job: publish the artifact created by the build job.
  deploy:
    runs-on: ubuntu-latest

    # Do not start deployment unless the build job succeeds.
    needs: build

    # Associate this deployment with the GitHub Pages environment.
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}

    steps:
      # Publish the artifact to GitHub Pages.
      - name: Deploy Website
        id: deployment
        uses: actions/deploy-pages@v4
```

Action versions can change over time. Check the official action documentation if GitHub reports that a version is unavailable or deprecated.

## 3. YAML components explained

| YAML component | Meaning in this workflow |
|---|---|
| `name` | Human-readable workflow name shown in GitHub Actions. |
| `on` | Events that trigger the workflow. |
| `push` | Starts the workflow when a commit is pushed. |
| `branches` | Restricts the push trigger to the listed branches. |
| `workflow_dispatch` | Enables manual workflow execution. |
| `permissions` | Grants the workflow only the repository permissions it needs. |
| `contents: read` | Allows the checkout action to read repository content. |
| `pages: write` | Allows the workflow to publish to GitHub Pages. |
| `id-token: write` | Allows the workflow to request an OIDC identity token for deployment. |
| `concurrency` | Controls overlapping workflow runs. |
| `group` | Names the concurrency group. |
| `cancel-in-progress` | Cancels an older in-progress run in the same group when a newer one starts. |
| `jobs` | Contains the jobs that make up the workflow. |
| `build` / `deploy` | Job IDs chosen by the project author. |
| `runs-on` | Selects the runner machine/operating system. |
| `steps` | Ordered tasks executed within a job. |
| `uses` | Runs a reusable action. |
| `run` | Executes shell commands on the runner. |
| `with` | Supplies input parameters to an action. |
| `path` | Specifies the directory to package as the Pages artifact. |
| `needs` | Declares a job dependency; here, deploy waits for build. |
| `environment` | Associates the deployment with a GitHub environment and its protection rules. |
| `name: github-pages` | Uses the GitHub Pages environment. |
| `url` | Publishes the deployment URL from the deployment step output. |
| `id` | Gives a step an identifier so later expressions can reference its outputs. |
| `steps.deployment.outputs.page_url` | Reads the URL returned by the deployment action. |

The `Validate Website Files` step is a basic file-presence check. It is not a full HTML validator, JavaScript test suite, or browser test.

## 4. Enable GitHub Pages

For a GitHub Free account, GitHub Pages is available for public repositories. If the repository is private, the Pages settings may ask you to upgrade or make the repository public.

1. Open the repository on GitHub.
2. Open **Settings → General** and confirm the repository visibility is **Public** if using GitHub Free.
3. Open **Settings → Pages**.
4. Under **Build and deployment → Source**, select **GitHub Actions**.
5. Do not select a Jekyll or Static HTML starter template if you are using the workflow file above; your own workflow performs the deployment.

## 5. Allow branches to deploy

The workflow uses this environment:

```yaml
environment:
  name: github-pages
```

GitHub environment protection rules can restrict which branches may deploy.

1. Open **Settings → Environments**.
2. Open the `github-pages` environment.
3. Find **Deployment branches and tags**.
4. If the environment uses selected branches/tags, add rules for:
   - `main`
   - `staging`
5. Save the rules if GitHub presents a save action.

If the environment is configured to allow all branches, no additional branch rule may be needed. Follow the rules displayed in your repository's environment settings.

## 6. Push and deploy the main branch

If Git is already initialized and the `origin` remote is configured:

```bash
git switch main
git add .
git commit -m "Add GitHub Actions CI/CD workflow"
git push origin main
```

The `push` event starts the workflow. Open the repository's **Actions** tab to inspect the run.

## 7. Create and deploy the staging branch

Create staging from the latest main branch:

```bash
git switch main
git pull origin main
git switch -c staging
```

Make and save a change in the website, then run:

```bash
git add .
git commit -m "Update staging website"
git push -u origin staging
```

The `staging` push starts the same workflow because `staging` is listed under `on.push.branches`.

For later staging updates:

```bash
git switch staging
# Edit and save files
git add .
git commit -m "Update staging website"
git push origin staging
```

## 8. CI and CD in this project

### Continuous Integration (CI)

The `build` job performs these tasks:

1. Checks out the repository.
2. Checks that the expected HTML, CSS and JavaScript files exist.
3. Configures GitHub Pages.
4. Uploads the `site/` directory as a deployment artifact.

### Continuous Deployment (CD)

The `deploy` job:

1. Waits for `build` to succeed because it declares `needs: build`.
2. Uses the `github-pages` environment.
3. Publishes the uploaded artifact using `actions/deploy-pages`.

## 9. Important: staging and production currently share one website

This sample uses one GitHub Pages site and one `github-pages` environment for both branches. Therefore, a successful deployment from `staging` can replace the content previously published from `main`, and vice versa.

The branch names alone do not create separate hosting environments.

If you need a stable production site and a separately accessible staging site, configure separate deployment destinations (for example, separate hosting projects/sites) and use separate deployment jobs/environments. Do not treat this single-site example as isolated staging and production hosting.

## 10. Troubleshooting

### Error: `Get Pages site failed` / `HttpError: Not Found`

**Likely cause:** GitHub Pages has not been enabled/configured for the repository, or the repository is not eligible for Pages under the current plan.

**Check:**
1. Confirm repository visibility and plan eligibility.
2. Open **Settings → Pages**.
3. Set the source to **GitHub Actions**.
4. Re-run the failed workflow after correcting the setting.

### Error: `Branch "staging" is not allowed to deploy`

**Cause:** the `github-pages` environment's deployment branch rules do not allow `staging`.

**Fix:** open **Settings → Environments → github-pages → Deployment branches and tags**, then allow `staging` (and `main` if both should deploy).

### Workflow does not start

Check:
- The workflow file is at `.github/workflows/deploy.yml`.
- The branch name in `on.push.branches` matches the branch you pushed.
- The YAML file was committed and pushed to GitHub.
- You are looking at the correct repository's Actions tab.

### Build fails during file validation

Confirm these exact paths exist and match capitalization:

```text
site/index.html
site/css/style.css
site/js/script.js
```

GitHub-hosted runners use Linux, where file and directory names are case-sensitive.

### Node.js deprecation warning

A Node.js runtime deprecation warning is not necessarily the cause of a failed job. Review the actual failed step. Update action versions when supported releases are available, and consult the official action release notes.

## 11. Useful Git commands

```bash
# Show the current branch
git branch

# Switch to main
git switch main

# Create and switch to staging
git switch -c staging

# See changed files
git status

# Stage all changes
git add .

# Commit changes
git commit -m "Describe your change"

# Push main
git push origin main

# Push staging for the first time
git push -u origin staging

# Push later staging commits
git push origin staging
```

## 12. Further learning

After this static-site example, extend the pipeline with:
- HTML/CSS/JavaScript linting and automated tests.
- A FastAPI backend and Pytest.
- Docker image builds.
- Deployment to Azure or another hosting provider.
- Separate staging and production deployment targets.
