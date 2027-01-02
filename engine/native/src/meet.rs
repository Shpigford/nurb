//! Where a thing touches the triangles of a design, for `play.rs`.
//!
//! Rapier looks at each triangle whose box meets the box of the thing. A marble in its groove has some hundred of those, and
//! touches three. Here only the triangles that are really near are looked at, which is the same answer in a fifth of the time.

use rapier3d::parry::bounding_volume::Aabb;
use rapier3d::parry::partitioning::TraversalAction;
use rapier3d::parry::query::details::ShapeCastOptions;
use rapier3d::parry::query::details::{ContactManifoldsWorkspace, NormalConstraints, TypedWorkspaceData, WorkspaceData};
use rapier3d::parry::query::{
    ClosestPoints, Contact, ContactManifold as Manifold, DefaultQueryDispatcher, NonlinearRigidMotion, PersistentQueryDispatcher,
    QueryDispatcher, ShapeCastHit, ShapeDistance, ShapeIntersection, Unsupported,
};
use rapier3d::parry::shape::{Shape, TriMesh};
use rapier3d::prelude::*;

/// The cosine of 5 degrees. Two contacts of a ball whose directions are nearer than that are one.
const ALIKE: f32 = 0.9962;

pub struct Near;

/// Says what it can't do itself, and the ordinary one of Rapier goes on.
type Not<T> = Result<T, Unsupported>;

impl QueryDispatcher for Near {
    fn intersection_test(&self, _: &Pose, _: &dyn Shape, _: &dyn Shape) -> Not<ShapeIntersection> {
        Err(Unsupported)
    }
    fn distance(&self, _: &Pose, _: &dyn Shape, _: &dyn Shape) -> Not<ShapeDistance> {
        Err(Unsupported)
    }
    fn contact(&self, _: &Pose, _: &dyn Shape, _: &dyn Shape, _: f32) -> Not<Option<Contact>> {
        Err(Unsupported)
    }
    fn closest_points(&self, _: &Pose, _: &dyn Shape, _: &dyn Shape, _: f32) -> Not<ClosestPoints> {
        Err(Unsupported)
    }
    fn cast_shapes(&self, _: &Pose, _: Vector, _: &dyn Shape, _: &dyn Shape, _: ShapeCastOptions) -> Not<Option<ShapeCastHit>> {
        Err(Unsupported)
    }
    fn cast_shapes_nonlinear(
        &self,
        _: &NonlinearRigidMotion,
        _: &dyn Shape,
        _: &NonlinearRigidMotion,
        _: &dyn Shape,
        _: f32,
        _: f32,
        _: bool,
    ) -> Not<Option<ShapeCastHit>> {
        Err(Unsupported)
    }
}

impl<M: Default + Clone + Send + Sync, C: Default + Copy + Send + Sync> PersistentQueryDispatcher<M, C> for Near {
    fn contact_manifolds(
        &self,
        pos12: &Pose,
        one: &dyn Shape,
        other: &dyn Shape,
        prediction: f32,
        manifolds: &mut Vec<Manifold<M, C>>,
        workspace: &mut Option<ContactManifoldsWorkspace>,
    ) -> Not<()> {
        match (one.as_trimesh(), other.as_trimesh()) {
            (Some(mesh), None) => touch(pos12, mesh, other, prediction, manifolds, false),
            (None, Some(mesh)) => touch(&pos12.inverse(), mesh, one, prediction, manifolds, true),
            _ => return Err(Unsupported),
        }
        // It has nothing to remember, but by it Rapier knows that the touching triangles are others each time.
        workspace.get_or_insert_with(|| ContactManifoldsWorkspace(Box::new(Nothing)));
        Ok(())
    }

    fn contact_manifold_convex_convex(
        &self,
        _: &Pose,
        _: &dyn Shape,
        _: &dyn Shape,
        _: Option<&dyn NormalConstraints>,
        _: Option<&dyn NormalConstraints>,
        _: f32,
        _: &mut Manifold<M, C>,
    ) -> Not<()> {
        Err(Unsupported)
    }
}

/// What Rapier keeps for a pair of shapes from one step to the next.
struct Nothing;

impl WorkspaceData for Nothing {
    fn as_typed_workspace_data(&self) -> TypedWorkspaceData<'_> {
        TypedWorkspaceData::Custom
    }
    fn clone_dyn(&self) -> Box<dyn WorkspaceData> {
        Box::new(Nothing)
    }
}

/// `at` is where the thing is in front of the mesh. `flipped` says that Rapier has the thing first.
fn touch<M: Default + Clone + Send + Sync, C: Default + Copy + Send + Sync>(
    at: &Pose,
    mesh: &TriMesh,
    thing: &dyn Shape,
    prediction: f32,
    manifolds: &mut Vec<Manifold<M, C>>,
    flipped: bool,
) {
    let mut near: Vec<u32> = Vec::with_capacity(8);
    let ball = thing.as_ball().map(|ball| (at.translation, (ball.radius + prediction).powi(2)));
    let room = thing.compute_aabb(at);
    let room = Aabb::new(room.mins - Vector::splat(prediction), room.maxs + Vector::splat(prediction));
    mesh.bvh().traverse(|node| {
        let (low, high) = (node.mins(), node.maxs());
        let meets = match ball {
            Some((middle, reach)) => (middle - middle.clamp(low, high)).length_squared() <= reach,
            None => low.cmple(room.maxs).all() && high.cmpge(room.mins).all(),
        };
        if !meets {
            return TraversalAction::Prune;
        }
        if let Some(triangle) = node.leaf_data()
            && (triangle as usize) < mesh.num_triangles()
        {
            near.push(triangle);
        }
        TraversalAction::Continue
    });
    near.sort_unstable();
    // What was pushed where a moment ago is where the solver starts from.
    let number = |manifold: &Manifold<M, C>| if flipped { manifold.subshape2 } else { manifold.subshape1 };
    let mut before = std::mem::take(manifolds).into_iter().peekable();
    for triangle in near {
        while before.next_if(|old| number(old) < triangle).is_some() {}
        let (first, second) = if flipped { (0, triangle) } else { (triangle, 0) };
        let mut manifold =
            before.next_if(|old| number(old) == triangle).unwrap_or_else(|| Manifold::with_data(first, second, M::default()));
        let corners = mesh.triangle(triangle);
        let edges = mesh.triangle_normal_constraints(triangle);
        let edges = edges.as_ref().map(|edges| edges as &dyn NormalConstraints);
        let by = DefaultQueryDispatcher;
        let _ = if flipped {
            by.contact_manifold_convex_convex(&at.inverse(), thing, &corners, None, edges, prediction, &mut manifold)
        } else {
            by.contact_manifold_convex_convex(at, &corners, thing, edges, None, prediction, &mut manifold)
        };
        // A rod remembers from which side a triangle was, also while it doesn't touch. A ball has nothing to remember.
        if ball.is_none() || !manifold.points.is_empty() {
            manifolds.push(manifold);
        }
    }
    if ball.is_some() && manifolds.len() > 1 {
        // A marble in a groove nearly as wide as itself is near forty triangles that all push the same way. The nearest of them carries it.
        let side = |manifold: &Manifold<M, C>| if flipped { manifold.local_n2 } else { manifold.local_n1 };
        let mut order: Vec<usize> = (0..manifolds.len()).collect();
        order.sort_by(|a, b| manifolds[*a].points[0].dist.total_cmp(&manifolds[*b].points[0].dist).then(a.cmp(b)));
        let mut kept: Vec<usize> = Vec::with_capacity(8);
        for one in order {
            if kept.iter().all(|other| side(&manifolds[*other]).dot(side(&manifolds[one])) < ALIKE) {
                kept.push(one);
            }
        }
        let mut number = 0;
        manifolds.retain(|_| {
            number += 1;
            kept.contains(&(number - 1))
        });
    }
}
