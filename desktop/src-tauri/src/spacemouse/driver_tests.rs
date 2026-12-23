//! Against a server that talks as 3Dconnexion's does by the notes in schwa/SpaceMouse. The real one was not at hand.

use super::*;

fn call(id: u64, method: &str, rest: &[Value]) -> Value {
    let mut call = vec![json!(CALL), json!(id.to_string()), json!(method), json!("")];
    call.extend_from_slice(rest);
    json!([EVENT, "3dconnexion:3dcontroller/7", call])
}

fn told(talk: &mut Talk, what: &str, value: Value) -> Option<Said> {
    let (replies, said) = talk.take(&call(9, "self:update", &[json!(what), value]), true);
    assert_eq!(replies, [json!([RESULT, "9", null])], "every call is answered");
    said
}

fn step(talk: &mut Talk, to: Camera) -> Step {
    match told(talk, "view.affine", json!(to.0.to_vec())) {
        Some(Said::Step(step)) => step,
        other => panic!("{other:?}"),
    }
}

/// The camera after it goes `by`, right, up and back, in its own directions.
fn moved(from: Camera, by: [f64; 3]) -> Camera {
    let mut to = from;
    for i in 0..3 {
        to.0[12 + i] += (0..3).map(|axis| from.axis(axis)[i] * by[axis]).sum::<f64>();
    }
    to
}

/// The camera after it swings around the middle of the room, `angle` counterclockwise from above.
fn swung(from: Camera, angle: f64) -> Camera {
    let (s, c) = angle.sin_cos();
    let mut to = from;
    for i in 0..4 {
        let (x, z) = (from.0[i * 4], from.0[i * 4 + 2]);
        to.0[i * 4] = c * x + s * z;
        to.0[i * 4 + 2] = c * z - s * x;
    }
    to
}

fn near(a: f64, b: f64) {
    assert!((a - b).abs() < 1e-3, "{a} is not {b}");
}

#[test]
fn it_introduces_itself_and_says_when_it_is_in_front() {
    let mut talk = Talk::default();
    assert!(talk.focus(true).is_none(), "nobody to tell yet");
    let (hello, _) = talk.take(&json!([0, "abc", 1, "Nl-Proxy v1.5.0.21901"]), true);
    assert_eq!(hello.last().unwrap(), &json!([2, "1", "3dx_rpc:create", "3dconnexion:3dmouse", "0.8.0"]));
    let (next, _) = talk.take(&json!([3, "1", { "connexion": "urdwU74Z" }]), true);
    assert_eq!(next[0][4], "urdwU74Z");
    // The number is as long as the real server's.
    let (ready, _) = talk.take(&json!([3, "2", { "instance": 370170960790u64 }]), true);
    assert_eq!(ready[0], json!([5, "3dconnexion:3dcontroller/370170960790"]));
    assert_eq!(ready[1][4], json!({ "focus": true }));
    assert_eq!(talk.focus(false).unwrap()[4], json!({ "focus": false }));
}

#[test]
fn it_answers_what_it_is_asked_and_refuses_what_it_does_not_know() {
    let mut talk = Talk::default();
    for what in ["view.affine", "view.frustum", "view.target", "model.extents", "pivot.position", "selection.empty", "hit.lookat", "frame.timingSource"] {
        let (reply, _) = talk.take(&call(4, "self:read", &[json!(what)]), true);
        assert_eq!(reply[0][0], 3, "{what}");
    }
    let (reply, _) = talk.take(&call(4, "self:read", &[json!("something.new")]), true);
    assert_eq!(reply[0][0], 4);
}

#[test]
fn a_camera_that_moves_moves_the_part_the_other_way() {
    let mut talk = Talk::default();
    told(&mut talk, "motion", json!(true));
    let tall = 2.0 * HALF_VIEW * AWAY;
    let at = Camera::start();
    // The camera to its left by a tenth of the view: the part goes right by as much.
    let to = moved(at, [-0.1 * tall, 0.0, 0.0]);
    near(step(&mut talk, to).right, 0.1);
    let up = moved(to, [0.0, 0.1 * tall, 0.0]);
    near(step(&mut talk, up).sink, 0.1);
    let closer = step(&mut talk, moved(up, [0.0, 0.0, -0.1 * AWAY]));
    near(closer.closer, 0.1);
    near(closer.tip, 0.0);
    near(closer.twist, 0.0);
}

#[test]
fn a_camera_that_swings_only_turns_the_part() {
    let mut talk = Talk::default();
    told(&mut talk, "motion", json!(true));
    // Around it counterclockwise, which shows the part turning clockwise.
    let turned = step(&mut talk, swung(Camera::start(), 0.05));
    near(turned.twist, 0.05);
    for still in [turned.right, turned.sink, turned.closer, turned.tip] {
        near(still, 0.0);
    }
}

#[test]
fn a_camera_that_rises_tips_the_part_toward_the_person() {
    let at = Camera::start();
    let (s, c) = 0.05f64.sin_cos();
    let mut to = at;
    for i in 0..3 {
        to.0[4 + i] = c * at.0[4 + i] - s * at.0[8 + i];
        to.0[8 + i] = c * at.0[8 + i] + s * at.0[4 + i];
        to.0[12 + i] = to.0[8 + i] * AWAY;
    }
    let tipped = at.step(&to, &[0.0; 3]);
    near(tipped.tip, 0.05);
    near(tipped.twist, 0.0);
    near(tipped.sink, 0.0);
}

#[test]
fn it_never_leaps_or_turns_to_nonsense() {
    let mut talk = Talk::default();
    told(&mut talk, "motion", json!(true));
    // Far past the middle of the part, and on.
    let past = moved(Camera::start(), [0.0, 0.0, -3.0 * AWAY]);
    assert_eq!(step(&mut talk, past).closer, 0.5);
    let on = step(&mut talk, moved(past, [0.0, 0.0, -1.0]));
    assert!(on.closer > 0.0 && on.closer < 0.5);
    for bad in [json!([1, 2]), json!("x"), json!(null), json!([null, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])] {
        assert_eq!(told(&mut talk, "view.affine", bad), None);
    }
}

#[test]
fn fit_is_a_view_from_the_same_side_with_the_cap_at_rest() {
    let mut talk = Talk::default();
    let fitted = moved(Camera::start(), [0.0, 0.0, -20.0]);
    assert_eq!(told(&mut talk, "view.affine", json!(fitted.0.to_vec())), Some(Said::Fit));
    // Front, which is another side.
    let front = json!([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 250, 1]);
    assert_eq!(told(&mut talk, "view.affine", front), None);
    // The last frame of a move, after it said the move was over.
    told(&mut talk, "motion", json!(true));
    assert_eq!(told(&mut talk, "motion", json!(false)), Some(Said::Rest));
    assert_eq!(told(&mut talk, "view.affine", json!(fitted.0.to_vec())), None);
}
