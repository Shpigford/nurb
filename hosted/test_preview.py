"""Transport-independent checks. The real guest and timeout proof is in proof.py."""
import subprocess
import sys
import unittest

from preview import HERE, MAX_JOB, preview


def validate(output):
    return subprocess.run([sys.executable, "-IS", str(HERE / "validate.py")],
                          input=output, capture_output=True, timeout=3)


class PreviewTests(unittest.TestCase):
    def test_empty_and_oversize_requests_cannot_boot_a_guest(self):
        for data in (b"", bytes(MAX_JOB + 1)):
            with self.assertRaises(ValueError):
                preview(data)

    def test_one_measurement_and_a_successful_exit(self):
        line = b"NURB_RESULT [73.2,16,4]\r\n"
        done = b"NURB_SUCCESS\r\n"
        result = validate(b"diagnostics\n" + line + done)
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, b"[73.2, 16, 4]\n")
        for output in (line, line + done * 2, line * 2 + done, done, line + done + b"NURB_FAILED\n",
                       bytes(65536) + b"\n" + line + done):
            self.assertNotEqual(validate(output).returncode, 0)

    def test_no_extra_fields_or_nonfinite_dimensions(self):
        for size in (b"[1,2,3,4]", b"[0,1,2]", b"[1,true,3]", b"[1,-2,3]", b"[NaN,1,2]",
                     b"[1e999,1,2]", b'{"url":"file"}', b"[1,2,100001]"):
            with self.subTest(size=size):
                self.assertNotEqual(validate(b"NURB_RESULT " + size + b"\nNURB_SUCCESS\n").returncode, 0)


if __name__ == "__main__":
    unittest.main()
