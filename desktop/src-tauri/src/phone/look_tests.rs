use super::super::channel::testing::Visitor;
use super::*;

const ROOM: Key = [7; 32];
const SECRET: Key = [9; 32];
const HOLE: Spot = [10.0, 0.0, 4.0];

fn shown(run: &str) -> Shown {
    Shown {
        run: run.into(),
        title: "Wall hook".into(),
        size: json!([40.0, 20.0, 8.0]),
        labels: vec![("Mounting hole".into(), HOLE)],
        glb: Arc::new(vec![5; CHUNK + 10]),
    }
}

/// A browser on the other end, with what it has been told.
struct Guest {
    conn: u32,
    channel: Channel,
    heard: Vec<Value>,
    shape: usize,
    dropped: bool,
}

impl Guest {
    fn connect(session: &mut Session, conn: u32) -> Self {
        let mut calling = Visitor::new(&SECRET, &ROOM);
        session.open(conn, 0);
        session.frame(conn, &calling.first(), 0);
        let Some(Put::Frame(to, answer)) = session.out.pop() else { panic!("no answer") };
        assert_eq!(to, conn);
        Self { conn, channel: calling.second(&answer), heard: Vec::new(), shape: 0, dropped: false }
    }

    fn join(session: &mut Session, conn: u32, name: &str) -> Self {
        let mut guest = Self::connect(session, conn);
        guest.say(session, json!({ "op": "join", "proto": 1, "min": 1, "name": name }), 0);
        guest
    }

    fn say(&mut self, session: &mut Session, said: Value, at: u64) {
        for frame in self.channel.seal(&Say::Json(said)).unwrap() {
            session.frame(self.conn, &frame, at);
        }
        self.read(session);
    }

    /// Reads what was sent to it, and leaves the rest for the others.
    fn read(&mut self, session: &mut Session) {
        while !session.owed.is_empty() {
            session.piece();
        }
        for put in std::mem::take(&mut session.out) {
            match put {
                Put::Frame(conn, frame) if conn == self.conn => match self.channel.open(&frame).unwrap() {
                    Some(Heard::Json(said)) => self.heard.push(said),
                    Some(Heard::Chunk { bytes, .. }) => self.shape += bytes.len(),
                    None => {}
                },
                Put::Drop(conn) if conn == self.conn => self.dropped = true,
                put => session.out.push(put),
            }
        }
    }

    fn people(&self) -> &Value {
        &self.heard.iter().rfind(|said| said["ev"] == "people").expect("it heard who is here")["people"]
    }
}

fn session() -> Session {
    Session::new(SECRET, ROOM, shown("r1"))
}

#[test]
fn a_guest_gets_one_build_and_the_people() {
    let mut session = session();
    let guest = Guest::join(&mut session, 1, "  Sam  ");
    assert_eq!(guest.heard[0]["title"], "Wall hook");
    assert_eq!(guest.heard[0]["run"], "r1");
    assert_eq!(guest.shape, CHUNK + 10);
    let people = guest.people();
    assert_eq!(people[0]["owner"], true);
    assert_eq!(people[1]["name"], "Sam");
    assert_eq!(guest.heard.last().unwrap()["you"], 1);
}

#[test]
fn a_pointer_at_a_named_hole_lands_on_it_for_the_owner() {
    let mut session = session();
    let mut guest = Guest::join(&mut session, 1, "Sam");
    guest.say(&mut session, json!({ "op": "point", "run": "r1", "label": "Mounting hole" }), 0);
    assert_eq!(session.people[1].point, Some(Point { run: "r1".into(), at: HOLE, label: Some("Mounting hole".into()) }));

    // A click names the feature once the engine has looked.
    guest.say(&mut session, json!({ "op": "point", "run": "r1", "at": [10.5, 1.0, 4.0] }), 0);
    assert_eq!(session.people[1].point.as_ref().unwrap().label, None);
    let asking = session.asking.pop().unwrap();
    session.named(asking, "Mounting hole", false);
    assert_eq!(session.people[1].point.as_ref().unwrap().label.as_deref(), Some("Mounting hole"));

    guest.say(&mut session, json!({ "op": "point", "run": "r1", "at": null }), 0);
    assert_eq!(session.people[1].point, None);
}

#[test]
fn a_spot_seen_through_a_named_hole_goes_to_the_hole() {
    let mut session = session();
    let mut guest = Guest::join(&mut session, 1, "Sam");
    guest.say(&mut session, json!({ "op": "point", "run": "r1", "at": [10.0, 50.0, 4.0], "from": [10.0, -90.0, 4.0], "to": [10.0, 900.0, 4.0] }), 0);
    let asking = session.ask().unwrap();
    assert_eq!((asking.from, asking.to), (Some([10.0, -90.0, 4.0]), Some([10.0, 900.0, 4.0])));
    session.named(asking, "Mounting hole", true);
    assert_eq!(session.people[1].point, Some(Point { run: "r1".into(), at: HOLE, label: Some("Mounting hole".into()) }));
}

#[test]
fn a_pointer_never_survives_or_reaches_a_new_build() {
    let mut session = session();
    let mut guest = Guest::join(&mut session, 1, "Sam");
    guest.say(&mut session, json!({ "op": "point", "run": "r1", "at": [1.0, 2.0, 3.0] }), 0);
    let late = session.asking.pop().unwrap();
    let mut other = Guest::join(&mut session, 2, "Alex");

    session.show(shown("r2"));
    other.read(&mut session);
    assert!(session.people.iter().all(|person| person.point.is_none()));
    assert!(other.people().as_array().unwrap().iter().all(|person| person["point"].is_null()));

    // Sent before the guest saw the new build, and answered by the engine after it.
    other.say(&mut session, json!({ "op": "point", "run": "r1", "at": [1.0, 2.0, 3.0] }), 0);
    other.say(&mut session, json!({ "op": "point", "run": "r1", "label": "Mounting hole" }), 0);
    other.say(&mut session, json!({ "op": "point", "at": [1.0, 2.0, 3.0] }), 0);
    session.named(late, "Mounting hole", false);
    assert!(session.people.iter().all(|person| person.point.is_none()));
    assert!(session.asking.is_empty());
}

#[test]
fn the_shape_is_sent_again_only_when_it_changed() {
    let mut session = session();
    let mut guest = Guest::join(&mut session, 1, "Sam");
    let mut renamed = shown("r1");
    renamed.title = "Big hook".into();
    session.show(renamed);
    guest.read(&mut session);
    assert_eq!(guest.heard.last().unwrap()["title"], "Big hook");
    assert!(guest.heard.last().unwrap()["bytes"].is_null());
    assert_eq!(guest.shape, CHUNK + 10);
    session.show(shown("r2"));
    guest.read(&mut session);
    assert_eq!(guest.shape, 2 * (CHUNK + 10));
}

#[test]
fn a_big_shape_holds_up_nothing_else() {
    let mut session = session();
    let mut big = shown("r2");
    big.glb = Arc::new(vec![6; CHUNK * 3]);
    let (mut sam, mut alex) = (Guest::join(&mut session, 1, "Sam"), Guest::join(&mut session, 2, "Alex"));
    sam.read(&mut session);
    session.show(big.clone());
    // Each guest gets a piece in turn, and an answer goes out between the pieces.
    session.piece();
    assert_eq!(session.owed.iter().map(|(_, sent)| *sent).collect::<Vec<_>>(), [0, CHUNK]);
    let pieces = session.out.len();
    session.frame(2, &alex.channel.seal(&Say::Json(json!({ "op": "here" }))).unwrap()[0], 0);
    assert_eq!(session.out.len(), pieces + 1);
    // A newer build drops what is left of this one.
    let mut newer = shown("r3");
    newer.glb = Arc::new(vec![7; 10]);
    session.show(newer);
    assert!(session.owed.len() == 2 && session.owed.iter().all(|(_, sent)| *sent == 0));
    sam.read(&mut session);
    alex.read(&mut session);
    // Both got the first build and the last, and one of them a piece of the one between.
    assert_eq!(sam.shape + alex.shape, 2 * (CHUNK + 10) + CHUNK + 2 * 10);
}

#[test]
fn one_spot_is_looked_up_at_a_time_and_only_the_newest() {
    let mut session = session();
    let mut guest = Guest::join(&mut session, 1, "Sam");
    let point = |x: f64| json!({ "op": "point", "run": "r1", "at": [x, 0.0, 0.0] });
    guest.say(&mut session, point(1.0), 0);
    assert_eq!(session.ask().unwrap().at[0], 1.0);
    guest.say(&mut session, point(2.0), 0);
    guest.say(&mut session, point(3.0), 0);
    assert!(session.ask().is_none());
    session.naming = false;
    assert_eq!(session.ask().unwrap().at[0], 3.0);
    session.naming = false;
    assert!(session.ask().is_none());
}

#[test]
fn a_renamed_label_is_looked_up_again() {
    let mut session = session();
    let mut guest = Guest::join(&mut session, 1, "Sam");
    guest.say(&mut session, json!({ "op": "point", "run": "r1", "label": "Mounting hole" }), 0);
    let mut renamed = shown("r1");
    renamed.labels = vec![("Wall anchor".into(), HOLE)];
    session.show(renamed);
    assert_eq!(session.people[1].point.as_ref().unwrap().label, None);
    let asking = session.ask().unwrap();
    session.named(asking, "Wall anchor", false);
    assert_eq!(session.people[1].point.as_ref().unwrap().label.as_deref(), Some("Wall anchor"));
}

#[test]
fn nothing_a_guest_says_reads_anything_else() {
    let mut session = session();
    let mut guest = Guest::join(&mut session, 1, "Sam");
    let before = guest.heard.len();
    for op in ["library", "project", "part", "http", "ws.open", "get", "look", ""] {
        guest.say(&mut session, json!({ "op": op, "id": 1, "part": "p2", "path": "/api/projects" }), 0);
    }
    assert_eq!(guest.heard.len(), before);
    assert!(session.out.is_empty());

    let mut early = Guest::connect(&mut session, 2);
    early.say(&mut session, json!({ "op": "library" }), 0);
    assert!(early.dropped && early.heard.is_empty());
}

#[test]
fn an_ended_invitation_says_so_and_hears_nothing_more() {
    let mut session = session();
    let mut guest = Guest::join(&mut session, 1, "Sam");
    session.end();
    guest.read(&mut session);
    assert_eq!(guest.heard.last().unwrap()["ev"], "end");
    guest.say(&mut session, json!({ "op": "point", "run": "r1", "label": "Mounting hole" }), 0);
    session.show(shown("r2"));
    assert!(session.out.is_empty());
    assert!(session.people.iter().all(|person| person.point.is_none()));
}

#[test]
fn the_wrong_secret_gets_nothing() {
    let mut session = session();
    session.open(1, 0);
    session.frame(1, &Visitor::new(&[1; 32], &ROOM).first(), 0);
    assert!(matches!(session.out.as_slice(), [Put::Drop(1)]));
    assert!(session.conns.is_empty());
}

#[test]
fn a_guest_that_leaves_floods_or_goes_quiet_is_gone() {
    let mut session = session();
    let mut left = Guest::join(&mut session, 1, "Sam");
    let mut flood = Guest::join(&mut session, 2, "Alex");
    let _quiet = Guest::join(&mut session, 3, "");
    assert_eq!(session.people[3].name, "Guest 3");
    left.say(&mut session, json!({ "op": "here" }), 100);
    assert_eq!(left.heard.last().unwrap()["ev"], "here");
    session.close(1);
    for _ in 0..=CHATTER {
        if !flood.dropped {
            flood.say(&mut session, json!({ "op": "here" }), 200);
        }
    }
    assert!(flood.dropped);
    session.sweep(QUIET_MS + 1);
    assert_eq!(session.people.len(), 1);
    assert!(session.conns.is_empty());
}

#[test]
fn a_page_that_needs_more_than_this_app_is_told() {
    let mut session = session();
    let mut newer = Guest::connect(&mut session, 1);
    newer.say(&mut session, json!({ "op": "join", "proto": 3, "min": 2, "name": "Sam" }), 0);
    assert_eq!(newer.heard, [json!({ "ev": "old" })]);
    assert!(newer.dropped);
    // One that can still speak the first version gets in, and is told which is spoken.
    let mut newer = Guest::connect(&mut session, 2);
    newer.say(&mut session, json!({ "op": "join", "proto": 3, "min": 1, "name": "Sam" }), 0);
    assert_eq!(newer.heard[0]["proto"], 1);
}

#[test]
fn a_spot_that_is_not_a_spot_is_ignored() {
    let mut session = session();
    let mut guest = Guest::join(&mut session, 1, "Sam");
    for at in [json!([1.0, 2.0]), json!("here"), json!([1e9, 0.0, 0.0]), json!([null, 0.0, 0.0])] {
        guest.say(&mut session, json!({ "op": "point", "run": "r1", "at": at }), 0);
    }
    guest.say(&mut session, json!({ "op": "point", "run": "r1", "label": "Another part" }), 0);
    guest.say(&mut session, json!({ "op": "camera", "camera": { "position": [1e9, 0, 0], "target": [0, 0, 0] } }), 0);
    assert_eq!(session.people[1].point, None);
    assert_eq!(session.people[1].camera, None);
}

fn glb(head: &Value) -> Vec<u8> {
    let mut head = serde_json::to_vec(head).unwrap();
    head.resize(head.len().next_multiple_of(4), b' ');
    let bin = [1u8, 2, 3, 4];
    let total = (20 + head.len() + 8 + bin.len()) as u32;
    [
        b"glTF".as_slice(),
        &2u32.to_le_bytes(),
        &total.to_le_bytes(),
        &(head.len() as u32).to_le_bytes(),
        b"JSON",
        &head,
        &4u32.to_le_bytes(),
        b"BIN\0",
        &bin,
    ]
    .concat()
}

#[test]
fn the_shape_does_not_name_other_parts() {
    let named = |a: &str, b: &str| json!({ "asset": { "version": "2.0" }, "nodes": [{ "name": a }, {}], "meshes": [{ "name": b }] });
    let out = without_names(glb(&named("part@secret_drawer@2", "color-ff0000-0@secret_drawer@2")));
    assert_eq!(out, glb(&named("part@@2", "color-ff0000-0@@2")));
    assert!(!String::from_utf8_lossy(&out).contains("secret"));
    let said = glb(&json!({ "scenes": [{ "extras": { "file": "secret" } }], "nodes": [{ "extras": { "file": "secret" } }], "meshes": [] }));
    assert_eq!(without_names(said), glb(&json!({ "scenes": [{}], "nodes": [{}], "meshes": [] })));
    let plain = glb(&named("part", "text"));
    assert_eq!(without_names(plain.clone()), plain);
    assert!(without_names(b"not a model".to_vec()).is_empty());
}

#[test]
fn the_link_holds_what_the_relay_never_hears() {
    let keys = Keys { token: "t".into(), secret: SECRET, room: ROOM };
    assert_ne!(keys.key(), keys.label("nurb-look-join-1"));
    // The page's tests hold the same two numbers.
    assert_eq!(hex(&keys.key()), "363263688c4841ac747975021a7ccde47a7b99f65a36d532edd319a166ec7ccf");
    assert_eq!(b64(&keys.label("nurb-look-join-1")), "B1VANntc6xreILRMqsu1Jv6yA0NKRnVkrP6h_8fK8PI");
}

#[test]
fn one_answer_from_the_relay_stands_for_every_ping_before_it() {
    let mut pace = Pace::default();
    pace.sent = AHEAD;
    assert!(!pace.clear());
    let Message::Ping(asked) = pace.ping() else { panic!("a ping") };
    // The pings sent at 4 and at 8 got one answer between them, and so did a bare one.
    pace.answered(&asked);
    assert_eq!(pace.taken, AHEAD);
    assert!(pace.clear());
    pace.answered(b"");
    assert_eq!(pace.taken, AHEAD);
}
