import SwiftUI

struct PrinterRow: View {
    let name: String
    let status: Printers.Status

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 12) {
                    title
                    Spacer(minLength: 0)
                    detail
                }
                VStack(alignment: .leading, spacing: 4) {
                    title
                    detail
                }
            }
            if status.state == "printing", let percent = status.percent {
                GeometryReader { area in
                    Capsule().fill(Theme.line)
                        .overlay(alignment: .leading) {
                            Capsule().fill(Theme.accent).frame(width: area.size.width * CGFloat(percent) / 100)
                        }
                }
                .frame(height: 3)
                .accessibilityHidden(true)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(Theme.ground, in: .rect(cornerRadius: 16))
        .accessibilityElement(children: .combine)
    }

    private var title: some View { Text(name).font(Theme.title(16, .body)).foregroundStyle(Theme.ink) }
    private var detail: some View { Text(status.words).font(Theme.text(14, .subheadline)).foregroundStyle(Theme.inkSoft) }
}
