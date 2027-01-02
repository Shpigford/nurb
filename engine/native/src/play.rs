//! Things that roll, fall, slide and stack in a design, with Rapier: one world for each case, on one core.
//!
//! Python says what goes in and what nobody knows for sure in this case, and gets back where each thing ended up and which places
//! it came through. Nothing in here decides whether that is good. Lengths are mm and weights grams, inside Rapier too: it takes two
//! contacts that are a thousandth of its unit apart for the same, and with meters a rod rolled a quarter as far as it should.

use rapier3d::parry::query::{DefaultQueryDispatcher, QueryDispatcher};
use rapier3d::parry::shape::{TriMesh, TriMeshFlags};
use rapier3d::prelude::*;

use crate::meet::Near;

/// A thing that is this far under the design or beside it is gone, in mm.
const GONE: f32 = 50.0;
/// Half a side of the table, in mm.
const SLAB: f32 = 2000.0;
/// How often a contact swings in one step, by itself.
const STIFF: f32 = 0.125;
/// How often is looked where things are, in steps.
const LOOK: usize = 4;
/// A thing lies still when its middle stays within so many mm for so many seconds. How fast it is says less: a screw that leans on two
/// others trembles and turns in its place for as long as anybody looks.
const STAYS: (f32, f32) = (0.24, 0.12);

/// One solid of a thing: what it is, its sizes, and where it sits in the thing.
pub enum Kind {
    Ball(f32),
    /// Its radius and half its length, along z.
    Cylinder(f32, f32),
    /// Half of each side.
    Box([f32; 3]),
    /// The hull of these corners.
    Hull(Vec<[f32; 3]>),
}

pub struct Solid {
    pub kind: Kind,
    pub at: [f32; 3],
    pub turned: [f32; 4],
}

pub struct Thing {
    body: Vec<Collider>,
    mass: MassProperties,
    /// How far it reaches from its middle.
    reach: f32,
    /// What it may go in one step and still meet a wall before its middle is through, in mm.
    thin: f32,
}

/// Where something is, by the planes around it: a normal and how far out it lies, in mm.
pub struct Place(pub Vec<[f32; 4]>);

impl Place {
    /// How far a point is outside, and below zero how deep inside.
    fn off(&self, at: Vector) -> f32 {
        self.0.iter().map(|p| p[0] * at.x + p[1] * at.y + p[2] * at.z - p[3]).fold(f32::MIN, f32::max)
    }
}

/// A piece of the design that turns about an axis.
pub struct Piece {
    pub shape: SharedShape,
    pub mass: MassProperties,
    pub origin: [f32; 3],
    pub axis: [f32; 3],
    /// How far it turns from where it was built until it meets what stands still, in radians.
    pub turns: [f32; 2],
}

pub struct Stage {
    pub still: Option<SharedShape>,
    pub pieces: Vec<Piece>,
    /// What everything stands on, in mm, if anything.
    pub table: Option<f32>,
    /// The corners of the design, in mm.
    pub low: [f32; 3],
    pub high: [f32; 3],
}

pub struct Start {
    pub at: [f32; 3],
    pub turned: [f32; 4],
    /// mm a second.
    pub speed: [f32; 3],
    /// When it is let go, in seconds.
    pub when: f32,
}

/// What is different from case to case.
pub struct Case {
    pub starts: Vec<Start>,
    /// Which way is down, as a push in m/s2.
    pub down: [f32; 3],
    /// The friction on the design and between things.
    pub grip: [f32; 2],
    pub bounce: f32,
    /// How much rolling costs, as part of the weight.
    pub rolling: f32,
    /// What holds a hinge back, as a part of what its piece weighs, 1 mm from the axis.
    pub stiff: f32,
    /// How heavy the pieces are this time, as part of what they would weigh when solid.
    pub solid: f32,
}

pub struct Rules {
    pub step: f32,
    pub seconds: f32,
    pub rounds: usize,
    /// Pictures a second, or none.
    pub film: f32,
    /// A hand takes what lies in this place, the lowest first, whenever everything is at rest.
    pub taken_from: Option<usize>,
    /// A piece that is turned: which, how far in radians, how many seconds that takes when nothing is in the way, and how hard a motor
    /// can push, in N mm. A hand pushes as hard as it has to.
    pub driven: Option<(usize, f32, f32, Option<f32>)>,
}

#[derive(Clone, Default)]
pub struct Visit {
    /// How near it came, and how far off it is at the end, in mm. Below zero is inside.
    pub nearest: f32,
    pub last: f32,
    /// When it first was inside, and below zero never.
    pub first: f32,
}

#[derive(Clone)]
pub struct Ended {
    pub at: [f32; 3],
    /// 0 lies still, 1 still moves, 2 fell away, 3 was taken, 4 was never let go.
    pub how: u8,
    /// How fast it still is, in mm a second.
    pub speed: f32,
    /// What it leans on at the end: the design, the table, a moving piece, and then the things, a bit for each.
    pub touches: u64,
    pub visits: Vec<Visit>,
    /// When it was taken or came to rest.
    pub when: f32,
}

pub struct Ran {
    pub ends: Vec<Ended>,
    pub seconds: f32,
    /// How far each piece is turned at the end.
    pub turned: Vec<f32>,
    /// Where everything is in each picture: seven numbers for each thing, and then for each piece.
    pub film: Vec<f32>,
    /// Something went through the design or away at a speed that can't be.
    pub broken: bool,
}

fn vector(v: [f32; 3]) -> Vector {
    Vector::new(v[0], v[1], v[2])
}

fn rotation(q: [f32; 4]) -> Rotation {
    Rotation::from_xyzw(q[0], q[1], q[2], q[3]).normalize()
}

/// The triangles of something. Every contact has to know which triangles lie beside its own, or a marble trips over their seams.
pub fn skin(points: &[[f64; 3]], faces: &[[u32; 3]]) -> Option<SharedShape> {
    let points = points.iter().map(|p| Vector::new(p[0] as f32, p[1] as f32, p[2] as f32)).collect();
    let flags = TriMeshFlags::FIX_INTERNAL_EDGES | TriMeshFlags::DELETE_DEGENERATE_TRIANGLES;
    TriMesh::with_flags(points, faces.to_vec(), flags).ok().map(SharedShape::new)
}

/// A piece of the design that turns, with its weight spread over its inside.
pub fn piece(points: &[[f64; 3]], faces: &[[u32; 3]], grams: f32, origin: [f32; 3], axis: [f32; 3], turns: [f32; 2]) -> Option<Piece> {
    let shape = skin(points, faces)?;
    let mut mass = shape.mass_properties(1.0);
    mass.set_mass(grams, true);
    (mass.mass() > 0.0 && mass.local_com.is_finite()).then_some(Piece { shape, mass, origin, axis, turns })
}

impl Thing {
    pub fn new(solids: &[Solid], grams: f32) -> Option<Thing> {
        let mut body = Vec::new();
        let mut reach = 0f32;
        for solid in solids {
            let (shape, turn) = match &solid.kind {
                Kind::Ball(r) => (SharedShape::ball(*r), Rotation::IDENTITY),
                // Its own axis is y.
                Kind::Cylinder(r, half) => (SharedShape::cylinder(*half, *r), Rotation::from_xyzw(0.5f32.sqrt(), 0.0, 0.0, 0.5f32.sqrt())),
                Kind::Box(half) => (SharedShape::cuboid(half[0], half[1], half[2]), Rotation::IDENTITY),
                Kind::Hull(corners) => {
                    (SharedShape::convex_hull(&corners.iter().map(|c| vector(*c)).collect::<Vec<_>>())?, Rotation::IDENTITY)
                }
            };
            let at = Pose::from_parts(vector(solid.at), rotation(solid.turned) * turn);
            let round = shape.compute_bounding_sphere(&at);
            reach = reach.max(round.center().length() + round.radius());
            body.push(ColliderBuilder::new(shape).position(at).density(0.0).build());
        }
        // The same plastic or steel all through, and as heavy as it is said to be.
        let thin = body.iter().map(|one: &Collider| one.shape().ccd_thickness()).fold(f32::MAX, f32::min);
        let mut mass = body.iter().map(|one| one.shape().mass_properties(1.0).transform_by(one.position())).reduce(|a, b| a + b)?;
        mass.set_mass(grams, true);
        (grams > 0.0 && mass.mass() > 0.0).then_some(Thing { body, mass, reach, thin })
    }
}

/// One case, until everything is at rest or the time is up.
pub fn run(stage: &Stage, things: &[Thing], places: &[Place], case: &Case, rules: &Rules) -> Ran {
    let mut world = PhysicsWorld::new();
    world.narrow_phase = NarrowPhase::with_query_dispatcher(Near.chain(DefaultQueryDispatcher));
    world.gravity = vector(case.down) * 1000.0;
    let weight = world.gravity.length();
    let with = &mut world.integration_parameters;
    with.dt = rules.step;
    with.length_unit = 10.0;
    with.num_solver_iterations = rules.rounds;
    with.friction_model = FrictionModel::Coulomb;
    // A contact is a spring that goes by the weight of the lighter one. As Rapier has it, a ball of 5 g sinks 2 mm into a flap of 1.5 g.
    with.contact_softness = SpringCoefficients::new(STIFF / rules.step, 10.0);
    with.static_contact_softness = with.contact_softness;
    with.normalized_prediction_distance = 0.01;
    with.contact_recycling = false;
    with.contact_clustering = false;
    with.max_ccd_substeps = 0;
    // Friction and bounce are those of the pair, which the design and the table have.
    let pair = |shape: SharedShape, grip: f32| {
        ColliderBuilder::new(shape).friction(grip).friction_combine_rule(CoefficientCombineRule::Max).restitution(case.bounce).density(0.0)
    };
    // A piece on a hinge can only turn, so all that the frame does to it is to end its turn, and `Piece::turns` says where. To let their
    // triangles meet too took seconds for each run, for the pin in its hole alone.
    let frame = InteractionGroups::new(Group::GROUP_1, !Group::GROUP_2, InteractionTestMode::And);
    let hinged = InteractionGroups::new(Group::GROUP_2, !Group::GROUP_1, InteractionTestMode::And);
    let mut ground = Vec::new();
    if let Some(still) = &stage.still {
        ground.push(world.insert_collider(pair(still.clone(), case.grip[0]).collision_groups(frame).build(), None));
    }
    if let Some(table) = stage.table {
        // A thick slab and not Rapier's endless plane, on which a round foot falls over by itself.
        let shape = SharedShape::cuboid(SLAB, SLAB, 50.0);
        ground.push(world.insert_collider(pair(shape, case.grip[0]).translation(Vector::new(0.0, 0.0, table - 50.0)).build(), None));
    }
    let anchor = world.insert_body(RigidBodyBuilder::fixed());
    let mut pieces = Vec::new();
    let mut motor = None;
    for (number, piece) in stage.pieces.iter().enumerate() {
        let by_hand = rules.driven.is_some_and(|(which, _, _, strong)| which == number && strong.is_none());
        let body = if by_hand { RigidBodyBuilder::kinematic_position_based() } else { RigidBodyBuilder::dynamic() };
        let mut mass = piece.mass;
        mass.set_mass(mass.mass() * case.solid, true);
        let body = world.insert_body(body.additional_mass_properties(mass).can_sleep(false));
        world.insert_collider(pair(piece.shape.clone(), case.grip[0]).collision_groups(hinged).build(), Some(body));
        if !by_hand {
            let (at, axis) = (vector(piece.origin), vector(piece.axis).normalize());
            let mut joint = RevoluteJointBuilder::new(axis).local_anchor1(at).local_anchor2(at).contacts_enabled(false);
            joint = joint.limits(piece.turns).motor_velocity(0.0, 1e9).motor_model(MotorModel::AccelerationBased);
            joint = joint.motor_max_force(case.stiff * mass.mass() * weight);
            if let Some((which, angle, takes, Some(strong))) = rules.driven
                && which == number
            {
                joint = joint.motor_velocity(angle / takes, 1e9).motor_max_force(strong * 1e6);
                motor = Some((world.insert_impulse_joint(anchor, body, joint), angle));
            } else {
                world.insert_impulse_joint(anchor, body, joint);
            }
        }
        pieces.push(body);
    }
    let many = things.len();
    let mut bodies: Vec<Option<RigidBodyHandle>> = vec![None; many];
    let far = vec![Visit { nearest: f32::MAX, last: f32::MAX, first: -1.0 }; places.len()];
    let mut ends = vec![Ended { at: [0.0; 3], how: 4, speed: 0.0, touches: 0, visits: far, when: -1.0 }; many];
    let mut film = Vec::new();
    let (mut calm, mut broken, mut pictures) = (vec![0f32; many], false, 0usize);
    // How far each piece has turned, over more than one round.
    let mut round = vec![0f32; pieces.len()];
    let mut stood = vec![Vector::splat(f32::MAX); many];
    let steps = (rules.seconds / rules.step).ceil() as usize;
    let (mut time, mut moved) = (0.0, 0.0);
    for step in 0..steps {
        time = step as f32 * rules.step;
        for (i, start) in case.starts.iter().enumerate() {
            if ends[i].how == 4 && time >= start.when {
                let thing = &things[i];
                let at = Pose::from_parts(vector(start.at), rotation(start.turned));
                let body = RigidBodyBuilder::dynamic().pose(at).linvel(vector(start.speed));
                let body = world.insert_body(body.additional_mass_properties(thing.mass).can_sleep(false).gyroscopic_forces_enabled(true));
                for solid in &thing.body {
                    let mut solid = solid.clone();
                    solid.set_friction(case.grip[1]);
                    solid.set_friction_combine_rule(CoefficientCombineRule::Min);
                    solid.set_restitution(case.bounce);
                    world.insert_collider(solid, Some(body));
                }
                bodies[i] = Some(body);
                ends[i].how = 1;
            }
        }
        if let Some((which, angle, takes, None)) = rules.driven {
            let part = ((time + rules.step) / takes).min(1.0);
            let (at, axis) = (vector(stage.pieces[which].origin), vector(stage.pieces[which].axis).normalize());
            let turn = Rotation::from_axis_angle(axis, angle * part);
            world.bodies[pieces[which]].set_next_kinematic_position(Pose::from_parts(at - turn * at, turn));
        }
        if rules.film > 0.0 && time * rules.film >= pictures as f32 {
            pictures += 1;
            for body in bodies.iter().copied().chain(pieces.iter().map(|body| Some(*body))) {
                let at = body.map_or(Pose::IDENTITY, |body| *world.bodies[body].position());
                let (t, q) = (at.translation, at.rotation);
                film.extend(if body.is_some() { [t.x, t.y, t.z, q.x, q.y, q.z, q.w] } else { [f32::NAN; 7] });
            }
        }
        // Rapier sweeps whatever goes half as far as it is thin, which took more than half of the time of a handful of screws.
        let sweeps = bodies.iter().zip(things).any(|(body, thing)| {
            body.is_some_and(|body| {
                let one = &world.bodies[body];
                (one.linvel().length() + one.angvel().length() * thing.reach) * rules.step > thing.thin
            })
        });
        world.integration_parameters.max_ccd_substeps = sweeps as usize;
        world.step();
        if step % LOOK != 0 {
            continue;
        }
        let passed = rules.step * LOOK as f32;
        for ((body, piece), round) in pieces.iter().zip(&stage.pieces).zip(&mut round) {
            let more = turned(world.bodies[*body].rotation(), piece.axis) - *round;
            *round += more - (more / std::f32::consts::TAU).round() * std::f32::consts::TAU;
        }
        if let (Some((joint, angle)), Some((which, ..))) = (motor, rules.driven)
            && (round[which] - angle) * angle.signum() >= 0.0
        {
            // It is where it has to be, and holds.
            if let Some(joint) = world.impulse_joints.get_mut(joint, true) {
                joint.data.set_motor_velocity(JointAxis::AngX, 0.0, 1e9);
            }
            motor = None;
        }
        let (mut quiet, mut waiting) = (true, false);
        for i in 0..many {
            let Some(body) = bodies[i] else {
                waiting |= ends[i].how == 4;
                continue;
            };
            let thing = &things[i];
            let one = &world.bodies[body];
            let (at, speed, spin) = (one.center_of_mass(), one.linvel(), one.angvel());
            let fast = speed.length() + spin.length() * thing.reach;
            let end = &mut ends[i];
            if !at.is_finite() || fast > 50_000.0 {
                broken = true;
            }
            for (place, visit) in places.iter().zip(&mut end.visits) {
                visit.last = place.off(at);
                visit.nearest = visit.nearest.min(visit.last);
                if visit.last <= 0.0 && visit.first < 0.0 {
                    visit.first = time;
                }
            }
            end.at = (at).into();
            end.speed = speed.length();
            if broken || at.z < stage.low[2] - GONE || (0..2).any(|k| at[k] < stage.low[k] - GONE || at[k] > stage.high[k] + GONE) {
                end.how = 2;
                end.when = time;
                world.remove_body(body);
                bodies[i] = None;
                moved = time;
                continue;
            }
            // Rolling costs a little where something carries it, and nothing in the air.
            let handles = one.colliders().to_vec();
            let carried = handles.iter().any(|one| world.narrow_phase.contact_pairs_with(*one).any(|pair| pair.has_any_active_contact()));
            if carried && spin.length() > 1e-6 && case.rolling > 0.0 {
                let spin_axis = spin.normalize();
                let inertia = one.mass_properties().effective_world_inv_inertia * spin_axis;
                let slower = case.rolling * weight * thing.mass.mass() * thing.reach * inertia.length() * passed;
                let left = (1.0 - slower / spin.length()).max(0.0);
                world.bodies[body].set_angvel(spin * left, false);
            }
            calm[i] = if (at - stood[i]).length() < STAYS.0 { calm[i] + passed } else { 0.0 };
            if calm[i] == 0.0 {
                stood[i] = at;
            }
            if calm[i] < STAYS.1 {
                quiet = false;
            } else if end.how != 0 {
                end.how = 0;
                end.when = time;
            }
            if calm[i] == 0.0 {
                end.how = 1;
            }
        }
        if broken {
            break;
        }
        let turning = rules.driven.is_some_and(|(_, _, takes, strong)| time < if strong.is_some() { takes.min(0.5) } else { takes });
        quiet &= pieces.iter().all(|piece| world.bodies[*piece].angvel().length() < 0.05);
        if quiet && !waiting && !turning && time > moved + 0.1 {
            // A hand takes the next one.
            let next = rules.taken_from.and_then(|place| {
                let there = (0..many).filter(|i| bodies[*i].is_some() && ends[*i].visits[place].last <= 0.0);
                there.min_by(|a, b| ends[*a].at[2].total_cmp(&ends[*b].at[2]))
            });
            let Some(next) = next else { break };
            if let Some(body) = bodies[next].take() {
                world.remove_body(body);
            }
            ends[next].how = 3;
            ends[next].when = time;
            calm.fill(0.0);
            moved = time;
        }
    }
    for i in 0..many {
        let Some(body) = bodies[i] else { continue };
        for own in world.bodies[body].colliders().to_vec() {
            for pair in world.narrow_phase.contact_pairs_with(own).filter(|pair| pair.has_any_active_contact()) {
                let other = if pair.collider1 == own { pair.collider2 } else { pair.collider1 };
                let bit = match ground.iter().position(|one| *one == other) {
                    Some(0) if stage.still.is_some() => 0,
                    Some(_) => 1,
                    None => {
                        let whose = world.colliders[other].parent();
                        if pieces.iter().any(|piece| Some(*piece) == whose) {
                            2
                        } else {
                            3 + bodies.iter().position(|one| *one == whose).unwrap_or(60)
                        }
                    }
                };
                ends[i].touches |= 1 << bit.min(63);
            }
        }
    }
    Ran { turned: round, ends, seconds: time, film, broken }
}

/// How far a piece is turned about its axis, between minus and plus one round.
fn turned(now: &Rotation, axis: [f32; 3]) -> f32 {
    2.0 * libm_atan2(Vector::new(now.x, now.y, now.z).dot(vector(axis).normalize()), now.w)
}

fn libm_atan2(y: f32, x: f32) -> f32 {
    rapier3d::na::RealField::atan2(y, x)
}
