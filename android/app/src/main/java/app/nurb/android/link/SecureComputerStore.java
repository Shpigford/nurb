package app.nurb.android.link;

import android.content.Context;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import org.json.JSONObject;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.Arrays;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** The private pairing key is encrypted with a device-bound, non-exportable key. */
final class SecureComputerStore {
    private static final String DEFAULT_ALIAS = "app.nurb.android.computer.v1";
    private final String alias;
    private final byte[] aad;
    private final AtomicFile file;
    SecureComputerStore(Context context) { this(context, DEFAULT_ALIAS); }
    SecureComputerStore(Context context, String alias) {
        this.alias = alias;
        this.aad = alias.getBytes(StandardCharsets.US_ASCII);
        file = new AtomicFile(new File(context.getNoBackupFilesDir(), "computer.enc"));
    }
    synchronized Computer read() throws IOException {
        if (!file.getBaseFile().exists() && !new File(file.getBaseFile().getPath() + ".bak").exists()) return null;
        byte[] plain = null;
        try {
            if (file.getBaseFile().length() > 16_384) throw new IOException("Saved connection is too large");
            byte[] stored = file.readFully();
            if (stored.length < 30 || stored[0] != 1 || stored.length > 16_384) throw new IOException("Invalid saved connection");
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, key(false), new GCMParameterSpec(128, Arrays.copyOfRange(stored, 1, 13)));
            cipher.updateAAD(aad);
            plain = cipher.doFinal(stored, 13, stored.length - 13);
            return Computer.fromJson(new JSONObject(new String(plain, StandardCharsets.UTF_8)));
        } catch (Exception e) { throw new IOException("The saved connection could not be opened. Pair with your computer again.", e); }
        finally { if (plain != null) Arrays.fill(plain, (byte) 0); }
    }
    synchronized void write(Computer computer) throws IOException {
        byte[] plain = null;
        FileOutputStream output = null;
        try {
            plain = computer.json().toString().getBytes(StandardCharsets.UTF_8);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, key(true));
            cipher.updateAAD(aad);
            byte[] iv = cipher.getIV();
            if (iv.length != 12) throw new IOException("Unexpected encryption nonce");
            byte[] sealed = cipher.doFinal(plain);
            output = file.startWrite();
            output.write(1); output.write(iv); output.write(sealed);
            file.finishWrite(output);
        } catch (Exception e) {
            if (output != null) file.failWrite(output);
            throw new IOException("The connection could not be saved securely. Try pairing again.", e);
        } finally { if (plain != null) Arrays.fill(plain, (byte) 0); }
    }
    synchronized void clear() throws IOException {
        try {
            file.delete();
            KeyStore keys = KeyStore.getInstance("AndroidKeyStore"); keys.load(null); keys.deleteEntry(alias);
        } catch (Exception e) { throw new IOException("The saved connection could not be removed", e); }
    }
    private SecretKey key(boolean create) throws Exception {
        KeyStore keys = KeyStore.getInstance("AndroidKeyStore"); keys.load(null);
        if (keys.containsAlias(alias)) return (SecretKey) keys.getKey(alias, null);
        if (!create) throw new IOException("The device key is missing");
        KeyGenerator generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        generator.init(new KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256).setRandomizedEncryptionRequired(true).build());
        return generator.generateKey();
    }
}
