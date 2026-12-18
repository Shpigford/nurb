//! The encrypted channel to one phone: `Noise_IK_25519_ChaChaPoly_SHA256`, with the
//! computer as the side that answers. `relay/PROTOCOL.md` is the contract.
//!
//! Nothing here does I/O. Any error means the caller drops the connection, because a
//! frame that does not open was altered, repeated, or out of order.

use serde_json::Value;
use snow::{Builder, HandshakeState, TransportState};

const PATTERN: &str = "Noise_IK_25519_ChaChaPoly_SHA256";
/// Someone looking at one part from a browser. Its two ends know each other only by the
/// secret in the invitation, and a browser has AES-GCM where it does not have ChaChaPoly.
const GUEST_PATTERN: &str = "Noise_NNpsk0_25519_AESGCM_SHA256";
const FRAME: usize = 65535;
/// A Noise message less its tag and our one type byte.
const PIECE: usize = FRAME - 16 - 1;
/// The most a phone may send as one message.
const MOST: usize = 1 << 20;
/// The most a guest may send as one message: a name, a spot or a view.
const GUEST_MOST: usize = 4096;
/// The most the computer may send, which is what the phone takes too.
pub const ANSWERS: usize = 8 << 20;
pub const CHUNK: usize = 65_000;

const LAST: u8 = 0;
const MORE: u8 = 1;
const BLOB: u8 = 2;

pub type Key = [u8; 32];

/// What the computer says back.
#[derive(Debug, Clone)]
pub enum Say {
    Json(Value),
    Chunk { id: u32, bytes: Vec<u8> },
}

/// What a phone said.
#[derive(Debug, PartialEq)]
pub enum Heard {
    Json(Value),
    /// A piece of a photo, for the request of that id.
    Chunk { id: u32, bytes: Vec<u8> },
}

pub fn new_identity() -> Result<(Key, Key), String> {
    let pair = Builder::new(PATTERN.parse().map_err(wrong)?).generate_keypair().map_err(wrong)?;
    Ok((key(&pair.private)?, key(&pair.public)?))
}

fn key(bytes: &[u8]) -> Result<Key, String> {
    bytes.try_into().map_err(|_| "a key is 32 bytes".to_string())
}

fn wrong(error: impl std::fmt::Display) -> String {
    error.to_string()
}

pub fn prologue(room: &Key) -> Vec<u8> {
    [b"nurb-relay-1".as_slice(), room].concat()
}

fn guest_prologue(room: &Key) -> Vec<u8> {
    [b"nurb-look-1".as_slice(), room].concat()
}

/// A connection that has not said anything yet.
pub struct Greeting(Box<HandshakeState>);

/// A connection whose phone has proved which key it holds.
pub struct Channel {
    transport: TransportState,
    /// Pieces of a message that has not ended yet.
    partial: Vec<u8>,
    /// The longest message the other side may send.
    most: usize,
}

impl Greeting {
    pub fn new(private: &Key, room: &Key) -> Result<Self, String> {
        let state = Builder::new(PATTERN.parse().map_err(wrong)?)
            .prologue(&prologue(room))
            .map_err(wrong)?
            .local_private_key(private)
            .map_err(wrong)?
            .build_responder()
            .map_err(wrong)?;
        Ok(Self(Box::new(state)))
    }

    /// Waits for someone who holds the secret of this room's invitation.
    pub fn guest(secret: &Key, room: &Key) -> Result<Self, String> {
        let state = Builder::new(GUEST_PATTERN.parse().map_err(wrong)?)
            .prologue(&guest_prologue(room))
            .map_err(wrong)?
            .psk(0, secret)
            .map_err(wrong)?
            .build_responder()
            .map_err(wrong)?;
        Ok(Self(Box::new(state)))
    }

    /// Takes the phone's first frame and gives back its key, our answer, and the channel.
    pub fn answer(mut self, frame: &[u8]) -> Result<(Key, Vec<u8>, Channel), String> {
        let mut buffer = vec![0; FRAME];
        self.0.read_message(frame, &mut buffer).map_err(wrong)?;
        let phone = key(self.0.get_remote_static().ok_or("no key came")?)?;
        let (answer, channel) = self.finish(MOST)?;
        Ok((phone, answer, channel))
    }

    /// The same for a guest, who has no key of its own.
    pub fn answer_guest(mut self, frame: &[u8]) -> Result<(Vec<u8>, Channel), String> {
        self.0.read_message(frame, &mut vec![0; FRAME]).map_err(wrong)?;
        self.finish(GUEST_MOST)
    }

    fn finish(mut self, most: usize) -> Result<(Vec<u8>, Channel), String> {
        let mut buffer = vec![0; FRAME];
        let size = self.0.write_message(&[], &mut buffer).map_err(wrong)?;
        buffer.truncate(size);
        let transport = self.0.into_transport_mode().map_err(wrong)?;
        Ok((buffer, Channel { transport, partial: Vec::new(), most }))
    }
}

impl Channel {
    /// Opens one frame. `None` while a longer message is still arriving.
    pub fn open(&mut self, frame: &[u8]) -> Result<Option<Heard>, String> {
        let mut buffer = vec![0; FRAME];
        let size = self.transport.read_message(frame, &mut buffer).map_err(wrong)?;
        let (kind, body) = buffer[..size].split_first().ok_or("an empty message")?;
        if *kind == BLOB {
            let (id, bytes) = body.split_at_checked(4).ok_or("a piece without its request")?;
            if bytes.len() > CHUNK {
                return Err("a piece that is too big".into());
            }
            return Ok(Some(Heard::Chunk { id: u32::from_be_bytes(id.try_into().expect("four bytes")), bytes: bytes.to_vec() }));
        }
        if !matches!(*kind, LAST | MORE) {
            return Err(format!("a message of kind {kind}"));
        }
        if self.partial.len() + body.len() > self.most {
            return Err("a message that is too long".into());
        }
        self.partial.extend_from_slice(body);
        if *kind == MORE {
            return Ok(None);
        }
        serde_json::from_slice(&std::mem::take(&mut self.partial)).map(|json| Some(Heard::Json(json))).map_err(wrong)
    }

    pub fn seal(&mut self, say: &Say) -> Result<Vec<Vec<u8>>, String> {
        match say {
            Say::Chunk { id, bytes } => {
                Ok(vec![self.frame(&[&[BLOB], &id.to_be_bytes(), bytes])?])
            }
            Say::Json(value) => {
                let text = serde_json::to_vec(value).map_err(wrong)?;
                let last = text.len().saturating_sub(1) / PIECE;
                text.chunks(PIECE)
                    .enumerate()
                    .map(|(at, piece)| self.frame(&[&[if at == last { LAST } else { MORE }], piece]))
                    .collect()
            }
        }
    }

    fn frame(&mut self, parts: &[&[u8]]) -> Result<Vec<u8>, String> {
        let mut out = vec![0; FRAME];
        let size = self.transport.write_message(&parts.concat(), &mut out).map_err(wrong)?;
        out.truncate(size);
        Ok(out)
    }
}

/// The side that calls: a phone, or another computer using this one's engine.
pub struct Calling(Box<HandshakeState>);

impl Calling {
    pub fn new(private: &Key, computer: &Key, room: &Key) -> Result<Self, String> {
        let state = Builder::new(PATTERN.parse().map_err(wrong)?)
            .prologue(&prologue(room))
            .map_err(wrong)?
            .local_private_key(private)
            .map_err(wrong)?
            .remote_public_key(computer)
            .map_err(wrong)?
            .build_initiator()
            .map_err(wrong)?;
        Ok(Self(Box::new(state)))
    }

    pub fn first(&mut self) -> Result<Vec<u8>, String> {
        let mut out = vec![0; FRAME];
        let size = self.0.write_message(&[], &mut out).map_err(wrong)?;
        out.truncate(size);
        Ok(out)
    }

    /// The computer's answer, which proves it holds the key the code named.
    pub fn second(mut self, frame: &[u8], most: usize) -> Result<Channel, String> {
        self.0.read_message(frame, &mut vec![0; FRAME]).map_err(wrong)?;
        Ok(Channel { transport: self.0.into_transport_mode().map_err(wrong)?, partial: Vec::new(), most })
    }
}

/// The phone's half, so the tests can be one.
#[cfg(test)]
pub mod testing {
    use super::*;

    pub struct Caller(Calling);

    impl Caller {
        pub fn new(private: &Key, computer: &Key, room: &Key) -> Self {
            Self(Calling::new(private, computer, room).unwrap())
        }

        pub fn first(&mut self) -> Vec<u8> {
            self.0.first().unwrap()
        }

        pub fn second(self, frame: &[u8]) -> Channel {
            self.0.second(frame, MOST).unwrap()
        }
    }

    /// A browser with an invitation.
    pub struct Visitor(Calling);

    impl Visitor {
        pub fn new(secret: &Key, room: &Key) -> Self {
            let state = Builder::new(GUEST_PATTERN.parse().unwrap())
                .prologue(&guest_prologue(room))
                .unwrap()
                .psk(0, secret)
                .unwrap()
                .build_initiator()
                .unwrap();
            Self(Calling(Box::new(state)))
        }

        pub fn first(&mut self) -> Vec<u8> {
            self.0.first().unwrap()
        }

        pub fn second(self, frame: &[u8]) -> Channel {
            self.0.second(frame, ANSWERS).unwrap()
        }
    }

    /// Opens what the computer sent: a chunk comes back as `(id, bytes)`.
    pub fn heard(channel: &mut Channel, frame: &[u8]) -> (u8, Vec<u8>) {
        let mut buffer = vec![0; FRAME];
        let size = channel.transport.read_message(frame, &mut buffer).unwrap();
        (buffer[0], buffer[1..size].to_vec())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn joined() -> (Key, Channel, Channel) {
        let (room, (computer, computer_key), (phone, phone_key)) =
            ([7; 32], new_identity().unwrap(), new_identity().unwrap());
        let mut caller = testing::Caller::new(&phone, &computer_key, &room);
        let first = caller.first();
        assert_eq!(first.len(), 96);
        let (seen, second, computer) = Greeting::new(&computer, &room).unwrap().answer(&first).unwrap();
        assert_eq!((second.len(), seen), (48, phone_key));
        (phone_key, computer, caller.second(&second))
    }

    #[test]
    fn a_message_longer_than_one_frame_arrives_whole() {
        let (_, mut computer, mut phone) = joined();
        let long = json!({ "text": "é".repeat(100_000) });
        let frames = phone.seal(&Say::Json(long.clone())).unwrap();
        assert_eq!(frames.len(), 4);
        let mut heard = None;
        for frame in &frames {
            assert!(heard.is_none() && frame.len() <= FRAME);
            heard = computer.open(frame).unwrap();
        }
        assert_eq!(heard, Some(Heard::Json(long)));
    }

    #[test]
    fn a_repeated_altered_or_swapped_frame_does_not_open() {
        let (_, mut computer, mut phone) = joined();
        let mut frames = ["one", "two", "three"].map(|text| phone.seal(&Say::Json(json!(text))).unwrap().remove(0));
        assert_eq!(computer.open(&frames[0]).unwrap(), Some(Heard::Json(json!("one"))));
        assert!(computer.open(&frames[0]).is_err(), "a repeat");

        let (_, mut computer, mut phone) = joined();
        frames = ["one", "two", "three"].map(|text| phone.seal(&Say::Json(json!(text))).unwrap().remove(0));
        assert!(computer.open(&frames[1]).is_err(), "out of order");

        let (_, mut computer, mut phone) = joined();
        let mut frame = phone.seal(&Say::Json(json!("one"))).unwrap().remove(0);
        frame[3] ^= 1;
        assert!(computer.open(&frame).is_err(), "altered");
    }

    #[test]
    fn a_piece_of_a_photo_arrives_with_its_request() {
        let (_, mut computer, mut phone) = joined();
        let frame = phone.seal(&Say::Chunk { id: 7, bytes: vec![1, 2, 3] }).unwrap().remove(0);
        assert_eq!(computer.open(&frame).unwrap(), Some(Heard::Chunk { id: 7, bytes: vec![1, 2, 3] }));
        let frame = phone.frame(&[&[BLOB], &[0, 0]]).unwrap();
        assert!(computer.open(&frame).is_err());
    }

    #[test]
    fn a_message_that_never_ends_is_refused() {
        let (_, mut computer, mut phone) = joined();
        let piece = vec![b'a'; PIECE];
        let refused = (0..20).any(|_| {
            let frame = phone.frame(&[&[MORE], &piece]).unwrap();
            computer.open(&frame).is_err()
        });
        assert!(refused);
    }

    #[test]
    fn the_wrong_room_or_the_wrong_computer_never_answers() {
        let (computer, computer_key) = new_identity().unwrap();
        let (phone, _) = new_identity().unwrap();
        let first = testing::Caller::new(&phone, &computer_key, &[1; 32]).first();
        assert!(Greeting::new(&computer, &[2; 32]).unwrap().answer(&first).is_err());
        let (other, _) = new_identity().unwrap();
        assert!(Greeting::new(&other, &[1; 32]).unwrap().answer(&first).is_err());
    }
}
