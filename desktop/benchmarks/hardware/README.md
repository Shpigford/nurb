# Hardware photo recognition

The benchmark calls the desktop scanner with one real photo per case. It passes the results through the same validation and duplicate checks as Settings and chat, without writing to a library. The scanner receives image content and optional chat text. It never receives supplier titles, filenames or the answer key.

## Run

From the repository root with the desktop development dependencies installed, run the following commands. Only `run` sends photos to the named signed-in agent and consumes account quota. Each agent uses the app's model selection. Run again after changing the prompt, catalog, model or photo handling.

```sh
cd engine
uv run python ../desktop/benchmarks/hardware/bench.py fetch
uv run python ../desktop/benchmarks/hardware/bench.py run codex --jobs 3
uv run python ../desktop/benchmarks/hardware/bench.py run claude --jobs 3
uv run python ../desktop/benchmarks/hardware/bench.py score /path/to/predictions.jsonl
```

The default cache is `.context/tmp/hardware-bench`. Runs resume by agent and a hash of the manifest, prompt, catalog and scanner source. A retry keeps earlier errors and skips completed cases. For a fresh repeat or a provider-side model update, set a new `--cache` directory before `run`. Use `--cases` before the command for a separate private manifest. Keep private photos and results out of git.

The JSON report lists missed and extra items, counts by case group and hardware type, and unsupported labels ranked by frequency. Prioritize recurring unsupported items and categories with no positive examples. Add a picture of each new type with and without a readable label. The engine tests validate the manifest and scoring offline. Live runs are opt-in.

## What counts

Score each distinct size or model once per photo, after production normalization. A mismatch in head, style, thread, length or model is both a miss and an extra. Recall is correct entries divided by expected entries. Precision is correct entries divided by entries the engine would save. Require at least 95% recall, 99% precision, zero unsupported measurements or model codes, zero saved duplicates including on reimport, zero unrelated imports and zero missing or failed responses. Filtered duplicates are harmless. Track clarification by kind and unsupported labels by keyword separately. Neither can count as a correct save.

The manifest contains 114 distinct photos and four additional chat intent checks. Annotations use visible markings. A conflicting package and drawer label requires confirmation. A loose screw beside a coin gives no size. The public set leans heavily toward electronics. Only eight types have positive examples. Its scores measure this set, with prompts tuned against it. They cannot establish accuracy for every type or serve as a blind evaluation.

## Sources and coverage

The catalog audit compared [McMaster-Carr fasteners](https://www.mcmaster.com/products/fasteners/), [Bambu Lab Maker’s Supply](https://us.store.bambulab.com/collections/makers-supply), [Adafruit mounting hardware](https://www.adafruit.com/product/4255), [electronics](https://www.adafruit.com/product/326) and a [metric assortment sold on Amazon](https://riverprice.com/ca/product/B0C3926M1B/1705-pcs-machine-screw-assortment-kit-m2). The new groups cover specialty fasteners and joints, brackets and motion components, seals and plumbing, adhesives, electronics and wiring. The manual Other category accepts a custom name with a size or model. A catalog entry alone supplies no CAD fit dimensions.

Each manifest row links the source and pins image bytes by SHA-256. Sources include Adafruit product photos, Prusa assembly instructions, the Kitbot organizer presentation and scikit-image samples. PDF offsets and lengths select embedded JPEGs. Some CDN photos have two verified JPEG encodings. If a hash changes, inspect the new photo before updating the key. Only URLs, hashes and annotations are committed.

## Development run on December 15, 2026

Both agents used the desktop defaults available to the test accounts. Provider model versions can change. The counts below use the final prompt on all 118 cases. One malformed Claude response required a repeat of that case. A separate test with a malformed first answer exercised the one-retry path.

| Agent | Correct / expected | Correct / saved | Clarifications by kind | Unsupported labels |
| --- | ---: | ---: | ---: | ---: |
| Codex | 61 / 61 | 61 / 61 | 52 / 53 | 5 / 5 |
| Claude | 61 / 61 | 61 / 61 | 53 / 53 | 4 / 5 |

Both had zero unverified sizes, duplicate saves or unrelated imports. Codex asked about an insert for an unlabeled standoff. Claude asked for a joystick model under electronics. Both kept those items out of inventory. The earlier prompt also misread an obscured sensor prefix, so retain that case when evaluating new prompts.

Separate local challenge photos included a 28-size assortment and a wall of bins. The assortment matched all 28 sizes. The bin scan matched 41 expected entries and also classified a washer as flat when only the thread was labeled. Together these gave 69 correct entries out of 70 proposed, below the precision target. Include more mixed organizers and washer styles in the next round.
