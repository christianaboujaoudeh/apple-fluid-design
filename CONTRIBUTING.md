# Contributing

Thanks for helping. The bar for changes is: *does this make an agent's design decisions better,
and is it true?*

## Ground rules

1. **Accuracy first.** Every API name, number and platform claim must be checkable. Link the
   Apple documentation page, WWDC session, or standard in your pull request. Values that are
   your own judgment must be labeled as such in the text.
2. **Original wording only.** Do not paste Apple's guideline text or content from other skills
   or books. Summarize in your own words and add the source to `ATTRIBUTION.md`.
3. **No Apple assets.** No Apple fonts, SF Symbols artwork, logos, or screenshots of Apple apps.
4. **Progressive disclosure.** Keep `SKILL.md` short (target under 200 lines). Detail goes in one
   reference file; link it from the workflow that needs it. Don't duplicate a rule in two files —
   link to it.
5. **Rules need reasons.** State why, and show a correct and an incorrect example when you add
   a rule.
6. **Stay honest about platforms.** Never describe a web, Flutter or JS-drawn implementation as
   native Liquid Glass.

## Making a change

1. Open an issue describing the problem (a prompt where the skill produced a poor result is the
   most useful kind).
2. Edit the smallest set of files that fixes it.
3. Run the structure check from the repository root:

   ```bash
   python evals/validate.py
   python evals/test_scripts.py    # if you touched scripts/ or examples/demo/
   ```

4. Re-run the affected scenario from `evals/evals.json` with and without your change and
   describe the difference in the pull request. If the change affects visual output, include
   before/after screenshots and say how they were captured.
5. Add a line to `CHANGELOG.md` under an "Unreleased" heading.

## Versioning

- **Patch** — corrections, clarifications, typo and link fixes.
- **Minor** — new references, workflows, examples, platforms; rule additions that don't change
  existing outcomes.
- **Major** — changes to modes, the scoring rubric, the phase structure, or any rule that would
  change what the skill produces for existing prompts.

Update `metadata.version` in `SKILL.md` and `CHANGELOG.md` together.

## Reporting outdated guidance

Apple revises its guidelines and APIs every year. If something here is stale, open an issue with
the page that changed and the date; that alone is a valuable contribution.
