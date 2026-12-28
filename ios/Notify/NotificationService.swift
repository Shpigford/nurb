import UserNotifications

/// iOS runs this for each alert from something somebody made, before it is shown. The relay
/// knows no words, so the thing's name and its sentence are put in here.
final class NotificationService: UNNotificationServiceExtension {
    override func didReceive(_ request: UNNotificationRequest, withContentHandler done: @escaping (UNNotificationContent) -> Void) {
        guard let said = Things.shared?.took(request.content.userInfo), let content = request.content.mutableCopy() as? UNMutableNotificationContent
        else { return done(request.content) }
        content.title = said.name
        content.body = said.words
        content.threadIdentifier = request.content.userInfo["thing"] as? String ?? ""
        done(content)
    }
}
