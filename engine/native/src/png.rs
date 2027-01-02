//! A PNG of a flat picture. Nearly every pixel repeats the one beside it or the one above, so those two places are looked at
//! first, and one more where the same bytes were last. That finds as much as zlib does by searching, in a tenth of the time.

const SHORTEST: usize = 4;
const LONGEST: usize = 258;
const FARTHEST: usize = 32768;
/// This many symbols share one set of codes.
const BLOCK: usize = 1 << 13;
const SLOTS: u32 = 14;

/// `pixels` is `w` pixels wide with 3 or 4 bytes each.
pub fn encode(pixels: &[u8], w: usize, h: usize, channels: usize) -> Vec<u8> {
    let mut out = b"\x89PNG\r\n\x1a\n".to_vec();
    let mut head = Vec::with_capacity(13);
    head.extend((w as u32).to_be_bytes());
    head.extend((h as u32).to_be_bytes());
    head.extend([8, if channels == 4 { 6 } else { 2 }, 0, 0, 0]);
    chunk(&mut out, b"IHDR", &head);
    // Each row begins with the number of its filter: none.
    let mut raw = Vec::with_capacity(pixels.len() + h);
    for row in pixels.chunks_exact((w * channels).max(1)) {
        raw.push(0);
        raw.extend_from_slice(row);
    }
    chunk(&mut out, b"IDAT", &compress(&raw, channels, w * channels + 1));
    chunk(&mut out, b"IEND", &[]);
    out
}

fn chunk(out: &mut Vec<u8>, kind: &[u8; 4], data: &[u8]) {
    out.extend((data.len() as u32).to_be_bytes());
    let from = out.len();
    out.extend(kind);
    out.extend(data);
    let sum = crc(&out[from..]);
    out.extend(sum.to_be_bytes());
}

fn crc(data: &[u8]) -> u32 {
    const TABLE: [u32; 256] = {
        let mut table = [0; 256];
        let mut at = 0;
        while at < 256 {
            let mut value = at as u32;
            let mut bit = 0;
            while bit < 8 {
                value = if value & 1 == 1 { 0xEDB8_8320 ^ (value >> 1) } else { value >> 1 };
                bit += 1;
            }
            table[at] = value;
            at += 1;
        }
        table
    };
    !data.iter().fold(!0, |sum, byte| TABLE[((sum ^ *byte as u32) & 255) as usize] ^ (sum >> 8))
}

fn adler(data: &[u8]) -> u32 {
    let (mut a, mut b) = (1u32, 0u32);
    // As many as fit before either sum runs over.
    for part in data.chunks(5552) {
        let (sixteens, rest) = part.as_chunks::<16>();
        for some in sixteens {
            b += 16 * a + some.iter().zip(1..).map(|(byte, at): (&u8, u32)| *byte as u32 * (17 - at)).sum::<u32>();
            a += some.iter().map(|byte| *byte as u32).sum::<u32>();
        }
        for byte in rest {
            a += *byte as u32;
            b += a;
        }
        a %= 65521;
        b %= 65521;
    }
    b << 16 | a
}

/// A byte, or (how long, how far back) as `long << 16 | far`.
type Symbol = u32;

/// zlib's format: `beside` is how far back the pixel to the left is, `above` the one above.
fn compress(raw: &[u8], beside: usize, above: usize) -> Vec<u8> {
    let mut bits = Bits { out: vec![0x78, 0x9C], held: 0, count: 0 };
    let mut seen = Seen::new(raw, beside, above);
    let mut symbols: Vec<Symbol> = Vec::with_capacity(BLOCK + 2);
    let mut at = 0;
    while at < raw.len() {
        let mut found = seen.before(at);
        // One that begins a pixel later and is longer by more than that pixel is worth its bytes.
        while found.0 >= SHORTEST && found.0 < 64 && at + beside < raw.len() {
            let later = seen.before(at + beside);
            if later.0 <= found.0 + 1 {
                break;
            }
            symbols.extend(raw[at..at + beside].iter().map(|byte| *byte as u32));
            at += beside;
            found = later;
        }
        let (mut long, far) = found;
        if long >= SHORTEST {
            // It may have begun in the pixel before, whose last byte is nearly always the same: how opaque it is.
            while long < LONGEST && at > far && raw[at - 1] == raw[at - 1 - far] && symbols.last().is_some_and(|last| last >> 16 == 0) {
                symbols.pop();
                at -= 1;
                long += 1;
            }
            symbols.push((long << 16 | (far - 1)) as u32);
            seen.passed(at + beside, at + long);
            at += long;
        } else {
            let pixel = beside.min(raw.len() - at);
            symbols.extend(raw[at..at + pixel].iter().map(|byte| *byte as u32));
            at += pixel;
        }
        if symbols.len() >= BLOCK {
            block(&mut bits, &symbols, at == raw.len());
            symbols.clear();
        }
    }
    if !symbols.is_empty() || raw.is_empty() {
        block(&mut bits, &symbols, true);
    }
    let mut out = bits.end();
    out.extend(adler(raw).to_be_bytes());
    out
}

/// Where the bytes at a place were before.
struct Seen<'a> {
    raw: &'a [u8],
    beside: usize,
    /// The pixel above, and those next to it, because a slanted edge moves from row to row.
    near: [usize; 6],
    /// The last places that began with the same bytes, one more than each, so that 0 means none.
    last: Vec<[u32; WAYS]>,
}

const WAYS: usize = 4;
/// A later try has to find this many bytes more.
const MORE: usize = 3;

impl<'a> Seen<'a> {
    fn new(raw: &'a [u8], beside: usize, above: usize) -> Seen<'a> {
        let near = [beside, above, above + beside, above.saturating_sub(beside), above + 2 * beside, above.saturating_sub(2 * beside)];
        Seen { raw, beside, near, last: vec![[0; WAYS]; 1 << SLOTS] }
    }

    #[inline(always)]
    fn slot(&self, at: usize) -> usize {
        (eight(self.raw, at).wrapping_mul(0x9E37_79B9_7F4A_7C15) >> (64 - SLOTS)) as usize
    }

    /// (how long, how far back) the longest repetition of what begins here is, and remembers this place.
    #[inline(always)]
    fn before(&mut self, at: usize) -> (usize, usize) {
        let (mut long, mut far) = (0, 0);
        if at + 8 > self.raw.len() {
            return (0, 0);
        }
        let mut look = |back: usize, more: usize| {
            if back > 0 && back <= at && back <= FARTHEST && long < LONGEST {
                let this = same(self.raw, at, back);
                if this > long + more {
                    (long, far) = (this, back);
                }
            }
        };
        // A tie goes to the nearer one: how far back it is costs more bits the farther it is.
        self.near.iter().for_each(|back| look(*back, MORE));
        let slot = self.slot(at);
        self.last[slot].iter().filter(|place| **place > 0).for_each(|place| look((at + 1).wrapping_sub(*place as usize), MORE));
        self.remember(slot, at);
        (long, far)
    }

    #[inline(always)]
    fn remember(&mut self, slot: usize, at: usize) {
        let ways = &mut self.last[slot];
        if ways[0] != at as u32 + 1 {
            ways.rotate_right(1);
            ways[0] = at as u32 + 1;
        }
    }

    /// Remembers the pixels that a repetition covered. Of a long one only the end, where something else begins.
    #[inline(always)]
    fn passed(&mut self, from: usize, to: usize) {
        let pixels = (to - from.min(to)) / self.beside;
        for pixel in pixels.saturating_sub(6)..pixels {
            let at = from + pixel * self.beside;
            if at + 8 <= self.raw.len() {
                self.remember(self.slot(at), at);
            }
        }
    }
}

#[inline(always)]
fn eight(raw: &[u8], at: usize) -> u64 {
    u64::from_le_bytes(raw[at..at + 8].try_into().unwrap())
}

/// How many bytes from here on are as those so far back.
#[inline(always)]
fn same(raw: &[u8], at: usize, back: usize) -> usize {
    let most = LONGEST.min(raw.len() - at);
    let (here, there) = (&raw[at..at + most], &raw[at - back..at - back + most]);
    let mut long = 0;
    while long + 8 <= most {
        let differ = eight(here, long) ^ eight(there, long);
        if differ != 0 {
            return long + (differ.trailing_zeros() / 8) as usize;
        }
        long += 8;
    }
    while long < most && here[long] == there[long] {
        long += 1;
    }
    long
}

struct Bits {
    out: Vec<u8>,
    held: u64,
    count: u32,
}

impl Bits {
    #[inline(always)]
    fn put(&mut self, value: u32, count: u32) {
        self.held |= (value as u64) << self.count;
        self.count += count;
        if self.count >= 32 {
            self.out.extend((self.held as u32).to_le_bytes());
            self.held >>= 32;
            self.count -= 32;
        }
    }

    fn end(mut self) -> Vec<u8> {
        let bytes = self.count.div_ceil(8) as usize;
        self.out.extend(&self.held.to_le_bytes()[..bytes]);
        self.out
    }
}

/// (symbol, how many further bits, their value) of a length, as RFC 1951 has it.
#[inline(always)]
fn length(long: u32) -> (usize, u32, u32) {
    if long == 258 {
        return (285, 0, 0);
    }
    let over = long - 3;
    if over < 8 {
        return (257 + over as usize, 0, 0);
    }
    let extra = over.ilog2() - 2;
    (257 + (4 * extra + (over >> extra)) as usize, extra, over & ((1 << extra) - 1))
}

/// The same of a distance, one less than it is.
#[inline(always)]
fn distance(over: u32) -> (usize, u32, u32) {
    if over < 4 {
        return (over as usize, 0, 0);
    }
    let extra = over.ilog2() - 1;
    ((2 * extra + (over >> extra)) as usize, extra, over & ((1 << extra) - 1))
}

fn block(bits: &mut Bits, symbols: &[Symbol], last: bool) {
    let (mut of_all, mut of_far) = ([0u32; 286], [0u32; 30]);
    of_all[256] = 1;
    for symbol in symbols {
        if symbol >> 16 == 0 {
            of_all[*symbol as usize] += 1;
        } else {
            of_all[length(symbol >> 16).0] += 1;
            of_far[distance(symbol & 0xFFFF).0] += 1;
        }
    }
    let (all, far) = (Codes::new(&of_all, 15), Codes::new(&of_far, 15));
    bits.put(last as u32 | 2 << 1, 3);
    describe(bits, &all.long, &far.long);
    for symbol in symbols {
        if symbol >> 16 == 0 {
            all.put(bits, *symbol as usize);
        } else {
            let (code, extra, value) = length(symbol >> 16);
            all.put(bits, code);
            bits.put(value, extra);
            let (code, extra, value) = distance(symbol & 0xFFFF);
            far.put(bits, code);
            bits.put(value, extra);
        }
    }
    all.put(bits, 256);
}

/// Writes how long each code is, which is all a reader needs.
fn describe(bits: &mut Bits, all: &[u8], far: &[u8]) {
    const ORDER: [usize; 19] = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
    let used = |codes: &[u8], least: usize| codes.iter().rposition(|long| *long > 0).map_or(least, |at| (at + 1).max(least));
    let (many, many_far) = (used(all, 257), used(far, 1));
    let lengths: Vec<u8> = all[..many].iter().chain(&far[..many_far]).copied().collect();
    // (symbol, further bits, their value): runs are said at once.
    let mut said: Vec<(usize, u32, u32)> = Vec::new();
    for run in lengths.chunk_by(|a, b| a == b) {
        let (value, mut left) = (run[0], run.len());
        if value != 0 {
            said.push((value as usize, 0, 0));
            left -= 1;
        }
        while left >= 3 {
            let (symbol, extra, least, most) = match (value, left) {
                (0, 11..) => (18, 7, 11, 138),
                (0, _) => (17, 3, 3, 10),
                _ => (16, 2, 3, 6),
            };
            let some = left.min(most);
            said.push((symbol, extra, (some - least) as u32));
            left -= some;
        }
        said.extend(std::iter::repeat_n((value as usize, 0, 0), left));
    }
    let mut count = [0u32; 19];
    said.iter().for_each(|(symbol, ..)| count[*symbol] += 1);
    let codes = Codes::new(&count, 7);
    let many_codes = ORDER.iter().rposition(|at| codes.long[*at] > 0).map_or(4, |at| (at + 1).max(4));
    bits.put((many - 257) as u32, 5);
    bits.put((many_far - 1) as u32, 5);
    bits.put((many_codes - 4) as u32, 4);
    ORDER[..many_codes].iter().for_each(|at| bits.put(codes.long[*at] as u32, 3));
    for (symbol, extra, value) in said {
        codes.put(bits, symbol);
        bits.put(value, extra);
    }
}

/// Huffman's codes for symbols that come this often.
struct Codes {
    long: Vec<u8>,
    code: Vec<u16>,
}

impl Codes {
    fn new(count: &[u32], most: u8) -> Codes {
        let mut long = lengths(count, most);
        // A reader wants at least two codes, also where one or none is used.
        for at in 0..2 {
            if long.iter().filter(|long| **long > 0).count() < 2 && long[at] == 0 {
                long[at] = 1;
            }
        }
        // All codes of a length come one after another, and are written from their last bit.
        let mut next = [0u32; 17];
        for at in 1..=15 {
            next[at + 1] = (next[at] + long.iter().filter(|long| **long as usize == at).count() as u32) << 1;
        }
        let code = long.iter().map(|long| {
            let code = next[*long as usize];
            next[*long as usize] += 1;
            if *long == 0 { 0 } else { (code as u16).reverse_bits() >> (16 - *long) }
        });
        Codes { code: code.collect(), long }
    }

    #[inline(always)]
    fn put(&self, bits: &mut Bits, symbol: usize) {
        bits.put(self.code[symbol] as u32, self.long[symbol] as u32);
    }
}

/// How long the code of each symbol is, `most` bits at most. Where Huffman's tree gets deeper than that, the counts are
/// made more alike until it doesn't.
fn lengths(count: &[u32], most: u8) -> Vec<u8> {
    let mut long = vec![0u8; count.len()];
    let mut used: Vec<(u64, usize)> =
        count.iter().enumerate().filter(|(_, count)| **count > 0).map(|(at, count)| (*count as u64, at)).collect();
    if used.len() < 2 {
        used.iter().for_each(|(_, at)| long[*at] = 1);
        return long;
    }
    loop {
        used.sort_unstable();
        let leaves = used.len();
        let mut weight: Vec<u64> = used.iter().map(|(count, _)| *count).collect();
        let mut parent = vec![0usize; 2 * leaves - 1];
        let (mut leaf, mut inner) = (0, leaves);
        for made in leaves..2 * leaves - 1 {
            let mut sum = 0;
            for _ in 0..2 {
                // The lighter of the next leaf and the next pair: both lie there in order.
                let next = if leaf < leaves && (inner >= made || weight[leaf] <= weight[inner]) { &mut leaf } else { &mut inner };
                sum += weight[*next];
                parent[*next] = made;
                *next += 1;
            }
            weight.push(sum);
        }
        let mut depth = vec![0u32; 2 * leaves - 1];
        for at in (0..2 * leaves - 2).rev() {
            depth[at] = depth[parent[at]] + 1;
        }
        if depth[..leaves].iter().all(|depth| *depth <= most as u32) {
            used.iter().zip(depth).for_each(|((_, at), depth)| long[*at] = depth as u8);
            return long;
        }
        used.iter_mut().for_each(|(count, _)| *count = *count / 2 + 1);
    }
}
