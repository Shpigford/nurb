package app.nurb.android.link;

import org.bouncycastle.crypto.InvalidCipherTextException;
import org.bouncycastle.crypto.modes.ChaCha20Poly1305;
import org.bouncycastle.crypto.params.AEADParameters;
import org.bouncycastle.crypto.params.KeyParameter;
import org.bouncycastle.crypto.params.X25519PrivateKeyParameters;
import org.bouncycastle.crypto.params.X25519PublicKeyParameters;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** The phone half of the Noise IK channel specified in relay/PROTOCOL.md. */
final class Noise {
    private static final byte[] EMPTY = new byte[0];
    private Noise() {}

    static byte[] randomKey() { return new X25519PrivateKeyParameters(new SecureRandom()).getEncoded(); }

    static byte[] publicKey(byte[] privateKey) {
        checkKey(privateKey);
        return new X25519PrivateKeyParameters(privateKey, 0).generatePublicKey().getEncoded();
    }

    static byte[] sha256(byte[]... inputs) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            for (byte[] input : inputs) digest.update(input);
            return digest.digest();
        } catch (GeneralSecurityException e) { throw new IllegalStateException("SHA-256 is unavailable", e); }
    }

    static byte[] concat(byte[]... inputs) {
        int length = 0;
        for (byte[] input : inputs) length = Math.addExact(length, input.length);
        byte[] output = new byte[length];
        int at = 0;
        for (byte[] input : inputs) {
            System.arraycopy(input, 0, output, at, input.length);
            at += input.length;
        }
        return output;
    }

    static void checkKey(byte[] key) {
        if (key.length != 32) throw new IllegalArgumentException("A Noise key must have 32 bytes");
    }

    static final class Cipher {
        private final byte[] key;
        private long count;
        Cipher(byte[] key) { checkKey(key); this.key = key.clone(); }
        byte[] seal(byte[] plain) throws GeneralSecurityException { return seal(plain, EMPTY); }
        byte[] open(byte[] sealed) throws GeneralSecurityException { return open(sealed, EMPTY); }
        byte[] seal(byte[] plain, byte[] associated) throws GeneralSecurityException { return crypt(true, plain, associated); }
        byte[] open(byte[] sealed, byte[] associated) throws GeneralSecurityException {
            if (sealed.length < 16) throw new GeneralSecurityException("Truncated encrypted frame");
            return crypt(false, sealed, associated);
        }
        private byte[] crypt(boolean encrypt, byte[] input, byte[] associated) throws GeneralSecurityException {
            // Noise reserves the last unsigned nonce and never reuses one, including on wraparound.
            if (count == -1L) throw new GeneralSecurityException("Encrypted channel expired");
            byte[] nonce = ByteBuffer.allocate(12).order(ByteOrder.LITTLE_ENDIAN).putInt(0).putLong(count).array();
            ChaCha20Poly1305 algorithm = new ChaCha20Poly1305();
            algorithm.init(encrypt, new AEADParameters(new KeyParameter(key), 128, nonce, associated));
            byte[] output = new byte[algorithm.getOutputSize(input.length)];
            try {
                int written = algorithm.processBytes(input, 0, input.length, output, 0);
                written += algorithm.doFinal(output, written);
                count++;
                return written == output.length ? output : Arrays.copyOf(output, written);
            } catch (InvalidCipherTextException | IllegalArgumentException e) {
                Arrays.fill(output, (byte) 0);
                throw new GeneralSecurityException("The encrypted frame could not be authenticated", e);
            }
        }
    }

    static final class Opened {
        final byte[] payload;
        final Cipher send;
        final Cipher receive;
        Opened(byte[] payload, Cipher send, Cipher receive) { this.payload = payload; this.send = send; this.receive = receive; }
    }

    static final class Greeting {
        private byte[] hash = "Noise_IK_25519_ChaChaPoly_SHA256".getBytes(StandardCharsets.US_ASCII);
        private byte[] chain = hash.clone();
        private Cipher cipher;
        private final byte[] mine;
        private final byte[] ephemeral;
        private final byte[] theirs;
        private int step;
        Greeting(byte[] prologue, byte[] mine, byte[] theirs) { this(prologue, mine, theirs, randomKey()); }
        Greeting(byte[] prologue, byte[] mine, byte[] theirs, byte[] ephemeral) {
            checkKey(mine); checkKey(theirs); checkKey(ephemeral);
            this.mine = mine.clone(); this.theirs = theirs.clone(); this.ephemeral = ephemeral.clone();
            mix(prologue); mix(theirs);
        }
        byte[] first() throws GeneralSecurityException { return first(EMPTY); }
        byte[] first(byte[] payload) throws GeneralSecurityException {
            if (step != 0) throw new GeneralSecurityException("Greeting already sent");
            step = 1;
            byte[] e = publicKey(ephemeral);
            mix(e);
            mixKey(ephemeral, theirs);
            byte[] s = seal(publicKey(mine));
            mixKey(mine, theirs);
            return concat(e, s, seal(payload));
        }
        Opened second(byte[] answer) throws GeneralSecurityException {
            if (step != 1 || answer.length < 48 || answer.length > Channel.MAX_FRAME) throw new GeneralSecurityException("Invalid computer greeting");
            step = 2;
            try {
                byte[] e = Arrays.copyOf(answer, 32);
                mix(e);
                mixKey(ephemeral, e);
                mixKey(mine, e);
                byte[] payload = open(Arrays.copyOfRange(answer, 32, answer.length));
                byte[][] split = derive(chain, EMPTY);
                return new Opened(payload, new Cipher(split[0]), new Cipher(split[1]));
            } finally {
                Arrays.fill(mine, (byte) 0); Arrays.fill(ephemeral, (byte) 0); Arrays.fill(chain, (byte) 0);
            }
        }
        private void mix(byte[] input) { hash = sha256(hash, input); }
        private void mixKey(byte[] privateKey, byte[] publicKey) throws GeneralSecurityException {
            byte[] shared = new byte[32];
            try {
                new X25519PrivateKeyParameters(privateKey, 0).generateSecret(new X25519PublicKeyParameters(publicKey, 0), shared, 0);
                byte[][] next = derive(chain, shared);
                chain = next[0]; cipher = new Cipher(next[1]);
            } catch (IllegalStateException | IllegalArgumentException e) {
                throw new GeneralSecurityException("Invalid computer key", e);
            } finally { Arrays.fill(shared, (byte) 0); }
        }
        private byte[] seal(byte[] plain) throws GeneralSecurityException {
            byte[] encrypted = cipher.seal(plain, hash);
            mix(encrypted);
            return encrypted;
        }
        private byte[] open(byte[] encrypted) throws GeneralSecurityException {
            byte[] plain = cipher.open(encrypted, hash);
            mix(encrypted);
            return plain;
        }
        private static byte[][] derive(byte[] chain, byte[] input) throws GeneralSecurityException {
            Mac hmac = Mac.getInstance("HmacSHA256");
            hmac.init(new SecretKeySpec(chain, "HmacSHA256"));
            byte[] temporary = hmac.doFinal(input);
            hmac.init(new SecretKeySpec(temporary, "HmacSHA256"));
            byte[] first = hmac.doFinal(new byte[]{1});
            byte[] second = hmac.doFinal(concat(first, new byte[]{2}));
            Arrays.fill(temporary, (byte) 0);
            return new byte[][]{first, second};
        }
    }
}
