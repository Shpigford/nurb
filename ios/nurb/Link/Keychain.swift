import Foundation
import Security

/// The paired computer, on this device only and never in a backup.
enum Keychain {
    private static var query: [CFString: Any] {
        [
            kSecClass: kSecClassGenericPassword,
            kSecAttrService: "computer",
            kSecAttrAccount: "paired",
        ]
    }

    static func read() -> Computer? {
        var found: CFTypeRef?
        let status = SecItemCopyMatching(
            query.merging([kSecReturnData: true, kSecMatchLimit: kSecMatchLimitOne]) { $1 } as CFDictionary, &found)
        guard status == errSecSuccess, let data = found as? Data else { return nil }
        return try? JSONDecoder().decode(Computer.self, from: data)
    }

    static func write(_ computer: Computer) throws {
        let data = try JSONEncoder().encode(computer)
        SecItemDelete(query as CFDictionary)
        let status = SecItemAdd(
            query.merging([
                kSecValueData: data,
                kSecAttrAccessible: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
            ]) { $1 } as CFDictionary, nil)
        guard status == errSecSuccess else { throw NSError(domain: NSOSStatusErrorDomain, code: Int(status)) }
    }

    static func clear() {
        SecItemDelete(query as CFDictionary)
    }
}
