# 3D Print Cost Calculator

A small, dependency-free browser tool for quoting FDM prints. Includes purge
waste, electricity, machine allowance, failed attempts, finishing labour,
packaging and a target gross profit margin. Example amounts use INR, but the
model works with any single consistent currency.

## Run locally

Install Python 3, then run this from the repository directory:

```sh
python -m http.server 8000
```

Open <http://localhost:8000>. On systems where Python is called `python3`, use
`python3 -m http.server 8000`. JavaScript modules need an HTTP server, so opening
`index.html` directly as a file is not supported. No build or package install is
needed. After loading the local page, all calculations run in your browser.

## Example

With the default inputs, one attempt costs 176 currency units. At a 10% full-print
failure rate, expected printing cost is 195.56. Add 50 for finishing and 20 for
packaging: expected cost is 265.56. A 30% gross margin gives a quote of **379.37**.

## Model and assumptions

- Material = (part/support grams + extra purge grams) / 1000 × filament price/kg.
- Power = hours × average watts / 1000 × electricity tariff/kWh.
- Attempt = material + power + hours × machine allowance/hour.
- Expected printing cost = attempt / (1 − failure percentage/100).
- Total cost = expected printing cost + finishing hours × labour/hour + packaging.
- Quote = total cost / (1 − margin percentage/100).

Failures consume a full attempt and occur independently at a constant rate.
Finishing and packaging happen once per successful order. This conservative
failure model may overestimate early failures. The machine allowance is entered
by the user; it is not an automatic depreciation calculation. Margin is profit
divided by selling price, not markup on cost. Do not double-count purge already
included in slicer weight. Tax, shipping, CAD/design labour, payment fees and
other overhead are not included unless you account for them separately.

## Tests

Use Node.js 18 or newer:

```sh
node --test cost.test.mjs
```

Tests cover a known quote, failure accounting, margin vs markup, zero costs and
invalid values. To check the interface, start the local server, change the print
weight, and verify the material cost changes. Clear a field and verify no stale
quote is shown.

## Contributing

Bug reports should include input values, the expected result and the actual
result. Small pull requests with an explanation and a calculation test are
welcome. Potential additions: multiple materials and optional quote export.

## Project status

Initial release. No adoption, download or user counts are claimed. Created with
AI assistance; maintainers should review changes and validate assumptions for
their own workflow.

## License

MIT. See [LICENSE](LICENSE).
