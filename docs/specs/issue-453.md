## Problem Statement

`scripts/lib/env_utils.py#L1-L16` and `scripts/lib/__init__.py` contain unused dead code (`get_venv_paths` and an empty module init file) that are not imported or referenced anywhere in the repository. They were added in commit `b504daba` with impact-review scripts, but the Python scripts utilizing them were removed in #434 / #445.

## Goal

Remove the dead utility files `scripts/lib/env_utils.py` and `scripts/lib/__init__.py` to clean up unreferenced code.

## Scope & File Boundaries

### Allowed Files (Create / Modify / Delete)
- `docs/specs/issue-453.md` (new)
- scripts/lib/env_utils.py
- scripts/lib/__init__.py

### Forbidden Files
- Any other source files, configuration files, or scripts outside `scripts/lib/`.

## Implementation Plan

1. Delete the unreferenced file `scripts/lib/env_utils.py`.
2. Delete the unreferenced file `scripts/lib/__init__.py`.
3. Run verification checks to ensure the repository remains healthy and type-checking succeeds.

## Definition of Done

- `scripts/lib/env_utils.py` is removed from the filesystem and tracked files.
- `scripts/lib/__init__.py` is removed from the filesystem and tracked files.
- `tsc --noEmit` exits successfully with status 0.

## Acceptance Criteria

- [ ] `scripts/lib/env_utils.py` does not exist in the working tree.
- [ ] `scripts/lib/__init__.py` does not exist in the working tree.
- [ ] `tsc --noEmit` exits with 0.

## Verification Commands

```bash
git status
tsc --noEmit
```

## Investigation Evidence
## Problem Statement

`scripts/lib/env_utils.py:1` and `scripts/lib/__init__.py` contain unused dead code (`get_venv_paths` and an empty module initialization file) that are not imported or referenced anywhere in the repository. These files were originally added in commit `b504daba` with impact-review scripts, but the Python scripts utilizing them were subsequently removed in #434 / #445.

## Goal

Remove the dead utility files `scripts/lib/env_utils.py` and `scripts/lib/__init__.py` to clean up unreferenced code.

## Scope & File Boundaries

### Allowed Files (Create / Modify / Delete)
- `scripts/lib/env_utils.py`
- `scripts/lib/__init__.py`

### Forbidden Files
- Any other source files, configuration files, or scripts outside `scripts/lib/`.

## Implementation Plan

1. Delete the unreferenced file `scripts/lib/env_utils.py`.
2. Delete the unreferenced file `scripts/lib/__init__.py`.
3. Run verification checks (`tsc --noEmit`) to ensure the repository remains healthy and type-checking succeeds.

## Definition of Done

- `scripts/lib/env_utils.py` is removed from the filesystem and tracked files.
- `scripts/lib/__init__.py` is removed from the filesystem and tracked files.
- `tsc --noEmit` exits successfully with status 0.

## Acceptance Criteria

- [ ] `scripts/lib/env_utils.py` does not exist in the working tree.
- [ ] `scripts/lib/__init__.py` does not exist in the working tree.
- [ ] `tsc --noEmit` exits with 0.

## Verification Commands

```bash
git status
tsc --noEmit
```

## Citations
- `scripts/lib/env_utils.py:1`: Defines `get_venv_paths` which is unreferenced across the repository.
- `scripts/lib/__init__.py`: Unreferenced empty module init file.
