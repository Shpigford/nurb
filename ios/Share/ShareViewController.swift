import UIKit
import UniformTypeIdentifiers

/// "nurb" in the share sheet. It puts the pictures where the app looks for them and opens the
/// app, which shows them in a new part's message. Nothing is sent from here: the person says
/// what they want first.
final class ShareViewController: UIViewController {
    private var started = false

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        guard !started else { return }
        started = true
        Task { await hand() }
    }

    private func hand() async {
        let providers = (extensionContext?.inputItems as? [NSExtensionItem] ?? [])
            .flatMap { $0.attachments ?? [] }
            .filter { $0.hasItemConformingToTypeIdentifier(UTType.image.identifier) }
        var kept = 0
        for (provider, name) in zip(providers, Inbox.names(providers.count)) where await keep(provider, as: name) { kept += 1 }
        guard kept > 0 else { return say("nurb couldn't take this picture. Open nurb and add it with the camera button there.") }
        guard openNurb() else { return say("Open nurb to say what you want to make. The pictures are waiting there.") }
        extensionContext?.completeRequest(returningItems: nil)
    }

    /// A file from Photos, or a picture only in memory, as a screenshot being marked up is.
    /// A file is only there until the handler returns, so it is copied inside it.
    private func keep(_ provider: NSItemProvider, as name: String) async -> Bool {
        await withCheckedContinuation { done in
            provider.loadItem(forTypeIdentifier: UTType.image.identifier) { item, _ in
                switch item {
                case let url as URL: done.resume(returning: (try? Inbox.put(copying: url, as: name)) != nil)
                case let data as Data: done.resume(returning: (try? Inbox.put(data, as: name)) != nil)
                case let image as UIImage:
                    done.resume(returning: image.jpegData(compressionQuality: 0.9).flatMap { try? Inbox.put($0, as: name) } != nil)
                default: done.resume(returning: false)
                }
            }
        }
    }

    /// A share extension has no way of its own to open its app, so this asks the app it was
    /// opened from, the one place in the chain that can.
    private func openNurb() -> Bool {
        var next: UIResponder? = self
        while let responder = next {
            if let application = responder as? UIApplication {
                application.open(URL(string: "nurb://photos")!)
                return true
            }
            next = responder.next
        }
        return false
    }

    private func say(_ words: String) {
        let alert = UIAlertController(title: nil, message: words, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { [weak self] _ in self?.extensionContext?.completeRequest(returningItems: nil) })
        present(alert, animated: true)
    }
}
