functions: check_bending
covers: flex or sag of a clamped rectangular arm under a known weight, bending limits

## Will it bend?

Never give a safe load, promise strength or use the print checks as a strength test. Decline critical or unknown uses. nurb has no movement figures for the strip yet, so say how to try it: clamp the printed strip, hang the weight from its tip and measure how far it moves after 10 seconds. Do not guess a displacement, failure point or fix. Do not change geometry or print settings to make a case qualify.

For an ordinary strip ask only what is missing. “How much does it weigh?” “Where does it sit?” Confirm that the weight stays still, centered on the free end, acting down through the thickness, and that a rigid clamp grips the first 20 mm across the full width. For a matching use, return the finished shape with the question attached. Leave unknown fields out. Read the answer from the new build’s `stats.bending`. Show the limitation in chat, including for a paired phone. Print has the same answer in About this part, under Bending.

```python
@part
def strip(grams=500):
    print_settings(walls=3, infill=100)
    return check_bending(Box(120, 20, 5), grams=grams, support="clamped_20mm",
                         load="static_tip", safety_critical=False)
```

The test strip runs along X with a 100 mm free span, 20 mm across Y and 5 mm through Z. The weight is 250 or 500 g. Use the actual PLA material. Model flat with Box(120, 20, 5) or on edge with Box(120, 5, 20), keeping +Z up for export. Turn the edge print flat for use, loading through the 5 mm thickness. Walls and infill are requested slicer settings. Changing print direction or setup requires a fresh build. Never reuse a prior result.
