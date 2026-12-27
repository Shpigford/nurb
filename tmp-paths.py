import collections, os, pathlib, sys, tempfile
if __name__ == "__main__":
    src = pathlib.Path("src/nurb/measurements.py"); old = src.read_text(encoding="utf-8")
    mark = "            outside()\n\n    sys.addaudithook"
    assert old.count(mark) == 1
    src.write_text(old.replace(mark, "            sys.stderr.write('OUT ' + path + chr(10)); sys.stderr.flush()\n" + mark), encoding="utf-8")
    try:
        sys.path.insert(0, "tests")
        import test_big_assembly as t
        from nurb import engine_run
        root = pathlib.Path(tempfile.mkdtemp()); (root / "parts").mkdir()
        (root / "system.py").write_text(t.SHARED)
        for n, s in {**t.PARTS, "rack": t.RACK}.items(): (root / "parts" / f"{n}.py").write_text(s)
        for i in range(2):
            r = engine_run.build(root, "rack"); print("build", i + 1, r["error"], "outside:", r.get("outside"), flush=True)
        engine_run._stop_all()
    finally:
        src.write_text(old, encoding="utf-8")
