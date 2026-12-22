functions:
covers: saving a camera view of a detail, such as a latch or a hinge, so the person can jump to it

## Save a view

A saved view is a name in the camera menu beside the part. Choosing it moves the camera there. Save one when the part has a detail the person has to look at closely and would not find by turning the part: a latch, a hinge, a cable exit, the hook that takes the load. A plain part needs none.

Call `save_view` after a build passes, with the detail's middle as `at`, in the part's own coordinates. `from` is the way from that spot to the camera. Walk outward from the detail along it and check that no wall stands in the way. For a detail in the front wall, look from the front: a negative y. `across` is how many mm the picture spans, about two to three times the detail's size.

You can keep three views on a part. Saving under a name you used before moves that view, so save again after an edit that moves the detail. Delete a view with `delete_view` when its detail is gone. A view the person saved is theirs: you cannot move or delete it.

Say the view's name in your answer, so the person knows it is there.
