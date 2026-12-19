# Repair a failure

Reproduce the failure with the smallest relevant command. Inspect its actual output and the linked requirement. Form one testable hypothesis, change the cause and rerun the affected checks. Do not remove assertions, relax permissions or reinterpret criteria to silence a failure.

If the environment is missing a dependency, report that fact separately from an implementation defect. Preserve useful checkpoint information so another provider can continue. Stop repeated identical retries when they provide no new evidence.
