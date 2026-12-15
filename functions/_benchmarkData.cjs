// The Pages builder uses Wrangler 3, which cannot parse Node's JSON import attributes.
exports.cases = require("../desktop/benchmarks/parts/cases.json");
exports.advanced = require("../desktop/benchmarks/parts/advanced.json");
// The offline scorer also imports the prompts while generating this file.
exports.verified = () => require("./_verified.json");
exports.catalog = require("../desktop/benchmarks/parts/catalog.json");
