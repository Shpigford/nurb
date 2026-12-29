import CryptoKit
import UIKit
import UserNotifications

/// Alerts for a part nobody is looking at. The computer says when, the relay hands it to
/// Apple in words that name nothing, and what it is about is worked out here.
@MainActor @Observable
final class Alerts: NSObject {
    static let shared = Alerts()

    enum Answer { case unasked, yes, no }

    /// Which of Apple's two servers knows this app. A build from Xcode is on the other one.
    #if DEBUG
        nonisolated static let env = "sandbox"
    #else
        nonisolated static let env = "production"
    #endif

    /// What the person said. Nil until iOS was asked.
    private(set) var answer: Answer?
    /// What Apple calls this app on this phone.
    private(set) var token: String? { didSet { if token != oldValue { changed() } } }
    /// What a tapped alert is about, until the screen it leads to is open.
    enum Destination: Equatable {
        case library
        case part(String)
        #if THINGS
            /// Something somebody made, by its number.
            case thing(String)
        #endif

        init?(_ info: [AnyHashable: Any]) {
            switch info["kind"] as? String {
            case "print_finished", "print_stopped": self = .library
            #if THINGS
                case _ where ThingMessage(info) != nil: self = .thing(info["thing"] as! String)
            #endif
            default:
                guard let ref = info["ref"] as? String else { return nil }
                self = .part(ref)
            }
        }
    }

    var tapped: Destination?

    @ObservationIgnored var changed: () -> Void = {}
    #if THINGS
        /// A message from something somebody made is here.
        @ObservationIgnored var came: ([(info: [AnyHashable: Any], came: Date)]) -> Void = { _ in }
    #endif
    /// Whether the screen shows what an alert is about.
    @ObservationIgnored var shows: (String) -> Bool = { _ in false }

    /// What an alert calls a part or a conversation. The computer works out the same.
    nonisolated static func ref(_ id: String) -> String {
        SHA256.hash(data: Data("nurb-alert-1\(id)".utf8)).prefix(16).map { String(format: "%02x", $0) }.joined()
    }

    /// Reads what iOS allows. The person can change it in Settings at any time.
    func refresh() async {
        let was = answer
        switch await UNUserNotificationCenter.current().notificationSettings().authorizationStatus {
        case .notDetermined: answer = .unasked
        case .denied: answer = .no
        default: answer = .yes
        }
        if answer != was { changed() }
        #if DEBUG && targetEnvironment(simulator)
            // The local test relay sends to a stand-in for Apple, even on a simulator without APNs.
            if ProcessInfo.processInfo.environment["NURB_TEST_PUSH"] == "1", AppState.relayURL.host == "127.0.0.1" {
                registered(Data(repeating: 1, count: 32))
                return
            }
        #endif
        // Every time, because Apple may have changed it. Before the person is asked too, so
        // a build that can't have alerts never offers one.
        UIApplication.shared.registerForRemoteNotifications()
    }

    /// Takes back what Apple calls this phone, so a computer it left can't reach it.
    func leave() {
        UIApplication.shared.unregisterForRemoteNotifications()
        token = nil
    }

    func ask() async {
        _ = try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])
        await refresh()
    }

    func registered(_ token: Data) {
        self.token = token.map { String(format: "%02x", $0) }.joined()
    }

    #if THINGS
        /// The alerts from things somebody made that iOS still shows.
        func delivered() async -> [(info: [AnyHashable: Any], came: Date)] {
            await UNUserNotificationCenter.current().deliveredNotifications()
                .map { ($0.request.content.userInfo, $0.date) }.filter { ThingMessage($0.0) != nil }
        }
    #endif

    /// Takes away the alerts about something that is on the screen now.
    func clear(_ refs: Set<String> = [], thing: String? = nil) {
        Task {
            let center = UNUserNotificationCenter.current()
            let old = await center.deliveredNotifications().filter {
                let info = $0.request.content.userInfo
                return refs.contains(info["ref"] as? String ?? "") || (thing != nil && info["thing"] as? String == thing)
            }
            center.removeDeliveredNotifications(withIdentifiers: old.map(\.request.identifier))
        }
    }
}

// Not the async versions: those finish on another thread, and UIKit ends the app for it.
extension Alerts: @preconcurrency UNUserNotificationCenterDelegate {
    func userNotificationCenter(
        _: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler done: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        #if THINGS
            came([(notification.request.content.userInfo, notification.date)])
        #endif
        done(shows(notification.request.content.userInfo["ref"] as? String ?? "") ? [] : [.banner, .sound])
    }

    func userNotificationCenter(_: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler done: @escaping () -> Void) {
        #if THINGS
            came([(response.notification.request.content.userInfo, response.notification.date)])
        #endif
        tapped = Destination(response.notification.request.content.userInfo)
        done()
    }
}

/// iOS gives an app its name for alerts, and the alert that opened it, only here.
final class AppDelegate: NSObject, UIApplicationDelegate {
    func application(_: UIApplication, didFinishLaunchingWithOptions _: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        UNUserNotificationCenter.current().delegate = Alerts.shared
        return true
    }

    func application(_: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken token: Data) {
        Alerts.shared.registered(token)
    }

    func application(_: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NSLog("NURB alerts are not available: %@", error.localizedDescription)
    }
}
