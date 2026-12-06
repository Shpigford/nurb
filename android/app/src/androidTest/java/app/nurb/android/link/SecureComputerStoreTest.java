package app.nurb.android.link;

import android.content.Context;
import android.content.ContextWrapper;
import android.content.pm.ApplicationInfo;
import android.os.Build;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.After;
import org.junit.Assume;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.KeyStore;
import java.util.UUID;
import static org.junit.Assert.*;

/** Exercises the device Keystore on an emulator, with a separate alias and data home. */
@RunWith(AndroidJUnit4.class)
public class SecureComputerStoreTest {
    private SecureComputerStore store;
    private File directory;
    private String alias;
    private Context target;

    @Before public void setUp() {
        Assume.assumeTrue("Requires an Android emulator", "ranchu".equals(Build.HARDWARE) || "goldfish".equals(Build.HARDWARE));
        target = InstrumentationRegistry.getInstrumentation().getTargetContext();
        String id = UUID.randomUUID().toString();
        directory = new File(target.getNoBackupFilesDir(), "keystore-test-" + id);
        assertTrue("Could not create isolated test directory", directory.mkdirs());
        alias = "app.nurb.android.test." + id;
        Context isolated = new ContextWrapper(target) {
            @Override public File getNoBackupFilesDir() { return directory; }
        };
        store = new SecureComputerStore(isolated, alias);
    }

    @After public void tearDown() throws Exception {
        if (store != null) store.clear();
        if (directory != null) {
            File[] files = directory.listFiles();
            if (files != null) for (File child : files) assertTrue("Could not remove test file", child.delete());
            assertTrue("Could not remove test directory", directory.delete());
        }
    }

    private Computer testComputer() {
        String field = PairingCode.encode(new byte[32]);
        return new Computer(PairingCode.parse("https://nurb.app/pair#1." + field + "." + field + "." + field)).named("Test workstation");
    }

    @Test public void credentialsRoundTripWithANonExportableDeviceKey() throws Exception {
        assertNull(store.read());
        Computer original = testComputer();
        store.write(original);
        Computer restored = store.read();
        assertNotNull(restored);
        // Compare as a boolean so a failure never prints either private key.
        assertTrue("Credential round trip changed the saved computer", original.json().toString().equals(restored.json().toString()));
        byte[] stored = Files.readAllBytes(new File(directory, "computer.enc").toPath());
        byte[] privateKey = original.json().getString("phoneKey").getBytes(StandardCharsets.US_ASCII);
        assertFalse("A private key was stored as plaintext", contains(stored, privateKey));
        KeyStore keys = KeyStore.getInstance("AndroidKeyStore");
        keys.load(null);
        assertNull("The wrapping key must not be exportable", keys.getKey(alias, null).getEncoded());
        store.clear();
        assertNull(store.read());
        assertFalse(keys.containsAlias(alias));
    }

    @Test public void modifiedCiphertextIsRejected() throws Exception {
        store.write(testComputer());
        File encrypted = new File(directory, "computer.enc");
        byte[] bytes = Files.readAllBytes(encrypted.toPath());
        bytes[bytes.length - 1] ^= 1;
        Files.write(encrypted.toPath(), bytes);
        try {
            store.read();
            fail("Modified credentials were accepted");
        } catch (IOException expected) {
            assertTrue("Recovery instructions are missing", expected.getMessage().contains("Pair with your computer again"));
        }
    }

    @Test public void appDisablesAndroidBackup() {
        assertEquals("App backup must be disabled", 0, target.getApplicationInfo().flags & ApplicationInfo.FLAG_ALLOW_BACKUP);
    }

    private static boolean contains(byte[] bytes, byte[] wanted) {
        for (int i = 0; i <= bytes.length - wanted.length; i++) {
            boolean same = true;
            for (int j = 0; j < wanted.length; j++) if (bytes[i + j] != wanted[j]) { same = false; break; }
            if (same) return true;
        }
        return false;
    }
}
