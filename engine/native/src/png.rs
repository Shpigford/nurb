//! A PNG of a picture with few colors, which most of nurb's are: five tones for each color, and what the edges between two of
//! them are mixed to. Each pixel is the number of its color then, which loses nothing and is a fourth of the bytes. Nearly
//! every pixel repeats the one beside it or the one above, so those two places are looked at first.
//!
//! Against zlib's slowest level on all four bytes of a pixel, that makes a file a third smaller in a tenth of the time.

const SHORTEST: usize = 3;
const LONGEST: usize = 258;
const FARTHEST: usize = 32768;
/// This many symbols share one set of codes.
const BLOCK: usize = 1 << 14;
const SLOTS: u32 = 15;
/// Nothing longer is looked for.
const ENOUGH: usize = 96;
/// How many earlier places are compared.
const TRIES: usize = 48;

/// `pixels` is `w` pixels wide with `N` bytes each, 3 or 4. None when it has more than 256 colors.
pub fn encode<const N: usize>(pixels: &[u8], w: usize, h: usize) -> Option<Vec<u8>> {
    let (colors, numbers) = palette::<N>(pixels)?;
    let mut out = b"\x89PNG\r\n\x1a\n".to_vec();
    let mut head = Vec::with_capacity(13);
    head.extend((w as u32).to_be_bytes());
    head.extend((h as u32).to_be_bytes());
    head.extend([8, 3, 0, 0, 0]);
    chunk(&mut out, b"IHDR", &head);
    chunk(&mut out, b"PLTE", &colors.iter().flat_map(|color| [color[0], color[1], color[2]]).collect::<Vec<_>>());
    // How opaque each is, up to the last that isn't quite.
    let clear: Vec<u8> = colors.iter().map(|color| color[3]).collect();
    if let Some(last) = clear.iter().rposition(|alpha| *alpha < 255) {
        chunk(&mut out, b"tRNS", &clear[..=last]);
    }
    // Each row begins with the number of its filter: none.
    let mut raw = Vec::with_capacity(numbers.len() + h);
    for row in numbers.chunks_exact(w.max(1)) {
        raw.push(0);
        raw.extend_from_slice(row);
    }
    chunk(&mut out, b"IDAT", &compress(&raw, 1, w + 1));
    chunk(&mut out, b"IEND", &[]);
    Some(out)
}

/// The colors of a picture and for each pixel the number of its own, when there are 256 at most.
fn palette<const N: usize>(pixels: &[u8]) -> Option<(Vec<[u8; 4]>, Vec<u8>)> {
    let (pixels, _) = pixels.as_chunks::<N>();
    let whole = |pixel: &[u8; N]| -> [u8; 4] { std::array::from_fn(|i| if i < N { pixel[i] } else { 255 }) };
    let mut colors: Vec<[u8; 4]> = Vec::new();
    let mut slots = [u16::MAX; 1024];
    let mut numbers = Vec::with_capacity(pixels.len());
    for run in pixels.chunk_by(|a, b| a == b) {
        let color = whole(&run[0]);
        let mut slot = (u32::from_le_bytes(color).wrapping_mul(0x9E37_79B1) >> 22) as usize;
        let number = loop {
            match slots[slot] {
                u16::MAX if colors.len() == 256 => return None,
                u16::MAX => {
                    slots[slot] = colors.len() as u16;
                    colors.push(color);
                    break slots[slot];
                }
                there if colors[there as usize] == color => break there,
                _ => slot = (slot + 1) & 1023,
            }
        };
        numbers.resize(numbers.len() + run.len(), number as u8);
    }
    Some((colors, numbers))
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
    let mut bits = Bits { out: vec![0x78, 0xDA], held: 0, count: 0 };
    let mut seen = Seen { raw, beside, above, last: vec![0; 1 << SLOTS], earlier: vec![0; FARTHEST], to: 0 };
    let mut symbols: Vec<Symbol> = Vec::with_capacity(BLOCK + 1);
    let mut at = 0;
    let mut found = seen.before(0, 0);
    while at < raw.len() {
        // One that begins a byte later and is longer is worth that byte.
        let later = if found.0 >= SHORTEST && found.0 < ENOUGH { seen.before(at + 1, found.0) } else { (0, 0) };
        let (long, far) = found;
        if long < SHORTEST || later.0 > long {
            symbols.push(raw[at] as u32);
            at += 1;
            found = if long < SHORTEST { seen.before(at, 0) } else { later };
        } else {
            symbols.push((long << 16 | (far - 1)) as u32);
            seen.passed(at + 1, at + long);
            at += long;
            found = seen.before(at, 0);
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
    above: usize,
    /// The last place that began with the same bytes, one more than it is, so that 0 means none.
    last: Vec<u32>,
    /// For each place the one before that, as far back as a repetition can reach.
    earlier: Vec<u32>,
    /// Up to here the places are remembered.
    to: usize,
}

impl Seen<'_> {
    /// (how long, how far back) the longest repetition of what begins here is, when it is longer than `least`.
    #[inline(always)]
    fn before(&mut self, at: usize, least: usize) -> (usize, usize) {
        // At the end of the picture nothing longer can begin.
        if at + least.max(8) > self.raw.len() {
            return (0, 0);
        }
        let (mut long, mut far) = (least.max(SHORTEST - 1), 0);
        // A tie goes to the nearer place, whose distance takes fewer bits.
        for back in [self.beside, self.above] {
            if back <= at && back <= FARTHEST {
                let this = same(self.raw, at, back);
                if this > long {
                    (long, far) = (this, back);
                }
            }
        }
        let mut place = self.last[self.slot(at)] as usize;
        let mut tries = TRIES;
        while place > 0 && tries > 0 && long < ENOUGH && at + long < self.raw.len() {
            let back = at + 1 - place;
            if back > FARTHEST {
                break;
            }
            // It can only be longer when it is the same at the end too.
            if back > 0 && self.raw[place - 1 + long] == self.raw[at + long] {
                let this = same(self.raw, at, back);
                // A short one from far away takes more bits than its bytes do.
                if this > long && !(this <= 4 && back > 4096) {
                    (long, far) = (this, back);
                }
            }
            let next = self.earlier[(place - 1) % FARTHEST] as usize;
            if next >= place {
                break;
            }
            (place, tries) = (next, tries - 1);
        }
        self.remember(at);
        if far == 0 { (0, 0) } else { (long, far) }
    }

    #[inline(always)]
    fn slot(&self, at: usize) -> usize {
        let four = u32::from_le_bytes(self.raw[at..at + 4].try_into().unwrap());
        (four.wrapping_mul(0x9E37_79B1) >> (32 - SLOTS)) as usize
    }

    #[inline(always)]
    fn remember(&mut self, at: usize) {
        if at >= self.to {
            let slot = self.slot(at);
            self.earlier[at % FARTHEST] = self.last[slot];
            self.last[slot] = at as u32 + 1;
            self.to = at + 1;
        }
    }

    /// Remembers what a repetition covered. Of a long one only the end, because it is flat, and what comes next is beside or
    /// above.
    #[inline(always)]
    fn passed(&mut self, from: usize, to: usize) {
        for at in from.max(to.saturating_sub(ENOUGH))..to.min(self.raw.len().saturating_sub(7)) {
            self.remember(at);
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

/// How often each code comes, for bytes and lengths, and for distances.
fn counted(symbols: &[Symbol]) -> ([u32; 286], [u32; 30]) {
    let (mut all, mut far) = ([0u32; 286], [0u32; 30]);
    for symbol in symbols {
        if symbol >> 16 == 0 {
            all[*symbol as usize] += 1;
        } else {
            all[length(symbol >> 16).0] += 1;
            far[distance(symbol & 0xFFFF).0] += 1;
        }
    }
    (all, far)
}

fn block(bits: &mut Bits, symbols: &[Symbol], last: bool) {
    let (mut of_all, of_far) = counted(symbols);
    of_all[256] = 1;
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
