#!/usr/bin/env python3
"""Holds the results of try.py against each other: compare.py <reference.json> <other.json> ..."""
import json, sys
first, *others = [json.load(open(p)) for p in sys.argv[1:]]; bad = 0
for o in others:
    a, b = first["built"], o["built"]; same = [k for k in a if k in b and a[k] == b[k] or a[k].get("sha256") and a[k]["sha256"] == b.get(k, {}).get("sha256")]
    print(f"{o['by']} against {first['by']}: {len(same)} of {len(a)} programs are the same to the last byte")
    for k in a:
        if k not in same: bad += 1; print("  differs:", k, a[k], b.get(k))
sys.exit(bool(bad))
