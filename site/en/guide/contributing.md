---
source: CONTRIBUTING.md
description: "Start with one reproducible issue or one focused change. Report undisclosed security issues privately."
---

# Contributing

Start with one reproducible issue or one focused change. Report undisclosed security issues privately.

## Development environment

Use Python 3.12 or later and [uv](https://docs.astral.sh/uv/). Start a topic branch from the current main branch. Use a disposable database, credentials and sample data. Follow the [local setup](./local.md) for application startup.

```sh
uv sync --locked --all-groups
uv run --locked black --check .
uv run --locked pytest -m 'not external'
uv run --locked pybabel compile -d app/locales
```

Run `actionlint` for workflow changes. Check the normal path, failure handling and compatibility. Record actual browser, container and backend coverage.

## Translate the interface

Wrap user-facing strings with `app.core.i18n._`. Update the template and affected catalogs.

```sh
uv run --locked pybabel extract -F babel.cfg -o app/locales/messages.pot .
uv run --locked pybabel update -i app/locales/messages.pot -d app/locales
uv run --locked pybabel compile -d app/locales
```

Commit the template and affected PO files. Keep compiled MO files local.

## Submit a change

Use the [issue templates](https://github.com/qqAys/StarDrive/issues/new/choose) or follow the [security policy](https://github.com/qqAys/StarDrive/blob/main/SECURITY.md). Explain the change, verification steps and compatibility impact in the PR. Include relevant documentation, translations and changelog updates.
