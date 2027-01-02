//! Work on one picture by several cores at once.

use std::sync::Mutex;
use std::thread;

/// Each piece of `work` is done by whoever is free, and the caller works along. `size` is how much there is in all, in steps
/// of some nanoseconds: what takes less than a start of a thread is worth stays here. What each does may not depend on what
/// another has done, so the answer is the same with any number of cores.
pub fn share<T>(work: impl Iterator<Item = T> + Send, size: usize, go: impl Fn(T) + Sync) {
    let cores = thread::available_parallelism().map_or(1, |cores| cores.get());
    let hands = cores.min(MOST).min(1 + size / WORTH);
    if hands == 1 {
        return work.for_each(go);
    }
    let work = Mutex::new(work);
    let hand = || {
        // The lock is only held to take the next one.
        while let Some(one) = { work.lock().unwrap().next() } {
            go(one);
        }
    };
    thread::scope(|all| {
        for _ in 1..hands {
            all.spawn(hand);
        }
        hand();
    });
}

/// Several pictures are drawn side by side too, and more hands on one of them hardly make it quicker.
const MOST: usize = 8;
const WORTH: usize = 20_000;
