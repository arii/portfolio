# Problem Statement (part 2 of 2)
Required CI checks run test suites that block merges and dispatches, including unit tests under `.github/workflows/ci.yml` (and related workflow files) as well as unit test suites located in `tests/unit/` and component test directories (e.g., `src/components/__tests__/Navigation.test.tsx` and `src/components/about/__tests__/FAQSection.test.tsx`). These tests assert implementation details of AI-generated code rather than end-to-end behavior, consuming CI time. Furthermore, repository documentation such as `AGENTS.md` and contributor guidelines mandate test creation for changes, which conflicts with Ari's Nov 27 rule that only functional integration tests count.

## Acceptance
- `AGENTS.md` has all mandatory unit-test creation directives removed.
- Verification commands pass successfully.

### Allowed Files
- `AGENTS.md`
