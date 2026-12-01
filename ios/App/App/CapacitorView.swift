import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        PocketBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Pocket Sanmarkkam is a static Next.js export: /read is out/read.html, /books is out/books.html.
/// Capacitor's default router serves index.html for every path without an extension, which would
/// show the home page when a page is loaded directly (a reload, or a full navigation). This router
/// serves the matching .html file when it exists, and index.html otherwise.
class PocketBridgeViewController: CAPBridgeViewController {
    override open func router() -> Router {
        PocketRouter()
    }
}

struct PocketRouter: Router {
    var basePath: String = ""

    func route(for path: String) -> String {
        let pathUrl = URL(fileURLWithPath: path)
        guard pathUrl.pathExtension.isEmpty else { return basePath + path }

        var page = path
        while page.hasSuffix("/") { page.removeLast() }
        if !page.isEmpty {
            let candidate = page + ".html"
            if FileManager.default.fileExists(atPath: basePath + candidate) {
                return basePath + candidate
            }
            let folderIndex = page + "/index.html"
            if FileManager.default.fileExists(atPath: basePath + folderIndex) {
                return basePath + folderIndex
            }
        }
        return basePath + "/index.html"
    }
}
