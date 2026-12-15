mmo-cr-admin-test

A Playwright test suite that runs journey and API tests against the MMO Catch Recording Admin portal.

The UI journey suite runs against Chrome, Microsoft Edge, Firefox and desktop Safari.

- [Local Development](#local-development)
  - [Requirements](#requirements)
    - [Node.js](#nodejs)
  - [Setup](#setup)
  - [Running local tests](#running-local-tests)
  - [Debugging local tests](#debugging-local-tests)
  - [Reports](#reports)
  - [Formatting and type checking](#formatting-and-type-checking)
  - [UI flow helpers & page objects](#ui-flow-helpers--page-objects)
  - [Project structure](#project-structure)
  - [API tests](#api-tests)
- [Production](#production)
  - [Running the tests](#running-the-tests)
- [Requirements of CDP Environment Tests](#requirements-of-cdp-environment-tests)
- [Running on GitHub](#running-on-github)
- [Licence](#licence)
  - [About the licence](#about-the-licence)

## Local Development

### Requirements

#### Node.js

Please install [Node.js](http://nodejs.org/) `>= v22.13.1` and [npm](https://nodejs.org/) `>= v9`. You will find it
easier to use the Node Version Manager [nvm](https://github.com/creationix/nvm)

To use the correct version of Node.js for this application, via nvm:

```bash
nvm use
```

### Setup

Install application dependencies:

```bash
npm install
```

Install the browsers used by the UI projects when running locally for the first time (add `--with-deps` on Linux):

```bash
npx playwright install firefox webkit chrome msedge
```

### Running local tests

Copy `.env.example` to `.env` (loaded automatically by [playwright.config.ts](playwright.config.ts)) and set
`ADMIN_ENV` (or `ENVIRONMENT`) to `dev`, `test`, `perf-test`, `ext-test` or `prod` to choose the environment under
test (defaults to `test`), or set `ADMIN_BASE_URL` / `BASE_URL` directly. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (or
`ADMIN_USER1_EMAIL`..`USER4` / `ADMIN_ACCOUNTS`) for authenticated UI test accounts when needed.

| Command                   | Runs                                                       |
| ------------------------- | ---------------------------------------------------------- |
| `npm test`                | All projects: every browser project plus the `api` project |
| `npm run test:ui`         | UI tests in Chrome only                                    |
| `npm run test:ui:all`     | UI tests in Chrome, Edge, Firefox and Safari               |
| `npm run test:api`        | API tests only                                             |
| `npm run test:pipeline`   | Chrome UI tests plus API tests (used by the CDP pipeline)  |
| `npm run test:smoke`      | Tests tagged `@smoke`                                      |
| `npm run test:regression` | Tests tagged `@regression`                                 |

UI tests default to one sequential worker (`PLAYWRIGHT_WORKERS=1`, `fullyParallel: false`). Set
`PLAYWRIGHT_WORKERS=<N>` alongside multiple accounts in `.env` to enable parallel workers (`fullyParallel: true`), or
target a specific account with `test.use(user1)`–`user4` (or `user('custom')`) from
[fixtures/commonfixture.ts](fixtures/commonfixture.ts).

### Debugging local tests

Failed tests automatically retain Playwright traces locally (`trace: 'retain-on-failure'`; `'on-first-retry'` on CI).

```bash
npx playwright test --debug
npx playwright show-trace test-results/<failed-test>/trace.zip
```

### Reports

Tests write Allure results to `allure-results/` and a Playwright HTML report to `playwright-report/`.

```bash
npm run generate:report   # build and open the Allure report
npx playwright show-report # open the Playwright HTML report
```

### Formatting and type checking

```bash
npm run format                                             # apply Prettier formatting
npm run format:check                                       # check formatting
npm run lint                                               # TypeScript type check (tsc --noEmit)
npm run typecheck                                          # alias for tsc --noEmit
npx tsc --noEmit --noUnusedLocals --noUnusedParameters     # strict unused-symbol check
```

The Husky pre-commit hook runs `format:check` and `lint` (run `npm run setup:husky` if `.npmrc` `ignore-scripts=true` skipped `postinstall`).

### UI flow helpers & page objects

Shared UI flows are test-scoped fixtures from [fixtures/commonfixture.ts](fixtures/commonfixture.ts).
Use flow fixtures (such as `navigationFlow`) instead of calling `.goto()` directly in specs. Page objects under
`pages/` extend `BasePage` (or `DateInputPage`, `YesNoPage`, `RemoveSelectionPage`) from
[basePage.ts](pages/shared/basePage.ts).

### Project structure

| Path                                                   | Purpose                                                                            |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| [fixtures/commonfixture.ts](fixtures/commonfixture.ts) | Page-object and flow fixtures, account selection, failure attachments              |
| `pages/`                                               | Page objects grouped by feature, extending [basePage.ts](pages/shared/basePage.ts) |
| `tests/ui/`                                            | UI specs; `helpers/` holds shared flow classes                                     |
| `tests/api/`, `services/`                              | API specs and the API clients they use                                             |
| `test-data/`                                           | Shared test data                                                                   |
| `utils/`                                               | Retry, test-account and `withSteps` helpers                                        |
| `test-cases/`                                          | Approved Markdown test plans produced by the BDD planner agent (`.github/agents/`) |
| `allure-setup.ts`                                      | Global setup run before every test run                                             |

### API tests

Alongside the browser journey tests, this suite supports pure API tests using Playwright's `request` fixture.

- Browser (UI) specs live under `tests/ui/` and API specs live under `tests/api/`. The `api` project only runs
  `tests/api/`, and the browser projects only run `tests/ui/`, so each spec runs once.
- Add API clients under `services/` (mirroring the `pages/` pattern), extending `BaseApi`, and expose them via a
  fixture in [fixtures/commonfixture.ts](fixtures/commonfixture.ts).
- Configure the target with `ADMIN_API_BASE_URL` (falls back to the Admin URL selected by `ADMIN_ENV` / `ENVIRONMENT`)
  and, if required, `ADMIN_API_TOKEN` to send a bearer token on every request.

Run only the API tests with:

```bash
npm run test:api
```

## Production

### Running the tests

Tests are run from the CDP-Portal under the Test Suites section. Before any changes can be run, a new docker image must be built, this will happen automatically when a pull request is merged into the `main` branch.
You can check the progress of the build under the actions section of this repository. Builds typically take around 1-2 minutes.

The CDP pipeline runs `npm run test:pipeline` (Chrome UI tests plus API tests) to stay within the pipeline time limit.
Run the other browsers locally or through the GitHub journey tests workflow.

The results of the test run are made available in the portal.

## Requirements of CDP Environment Tests

1. Your service builds as a docker container using the `.github/workflows/publish.yml`
   The workflow tags the docker images allowing the CDP Portal to identify how the container should be run on the platform.
   It also ensures its published to the correct docker repository.

2. The Dockerfile's entrypoint script should return exit code of 0 if the test suite passes or 1/>0 if it fails

3. Test reports should be published to S3 using the script in `./bin/publish-tests.sh`

## Running on GitHub

Alternatively you can run the test suite as a GitHub workflow.
Test runs on GitHub are not able to connect to the CDP Test environments. Instead, they run the tests agains a version of the services running in docker.
A docker compose `compose.yml` is included as a starting point, which includes the databases (mongodb, redis) and infrastructure (localstack) pre-setup.

Steps:

1. Edit the compose.yml to include your services.
2. Modify the scripts in docker/scripts to pre-populate the database, if required and create any localstack resources.
3. Test the setup locally with `docker compose up` and `npm test`
4. Set up the workflow trigger in `.github/workflows/journey-tests.yml`.

By default, the provided workflow will run when triggered manually from GitHub or when triggered by another workflow.

If you want to use the repository exclusively for running docker composed based test suites consider disabling the `publish.yml` workflow.

## Licence

THIS INFORMATION IS LICENSED UNDER THE CONDITIONS OF THE OPEN GOVERNMENT LICENCE found at:

<http://www.nationalarchives.gov.uk/doc/open-government-licence/version/3>

The following attribution statement MUST be cited in your products and applications when using this information.

> Contains public sector information licensed under the Open Government licence v3

### About the licence

The Open Government Licence (OGL) was developed by the Controller of Her Majesty's Stationery Office (HMSO) to enable
information providers in the public sector to license the use and re-use of their information under a common open
licence.

It is designed to encourage use and re-use of information freely and flexibly, with only a few conditions.
