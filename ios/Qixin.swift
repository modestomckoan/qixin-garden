import SwiftUI
import WebKit
import AVKit

@main
struct QixinApp: App {
    var body: some Scene {
        WindowGroup {
            TabView {
                Website()
                    .tabItem { Label("栖心", systemImage: "leaf") }
                Courses()
                    .tabItem { Label("离线课程", systemImage: "headphones") }
            }.accentColor(.green)
        }
    }
}

struct Website: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let web = WKWebView(frame: .zero, configuration: config)
        web.allowsBackForwardNavigationGestures = true
        if let root = Bundle.main.resourceURL {
            web.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
        }
        return web
    }
    func updateUIView(_ view: WKWebView, context: Context) {}
}

struct Courses: View {
    let groups = ["自我关怀","睡前安心","找回专注","减轻压力","慢慢成长"]
    let first = ["rest","sleep","kind","focus","morning","night"]
    let names = ["放下疲惫","安心入睡","关爱自己","找回专注","晨间练习","睡前放松"]
    var body: some View {
        NavigationView {
            List {
                Section("第一季") {
                    ForEach(first.indices, id: \.self) { i in
                        NavigationLink(names[i]) { Listening(file: first[i], title: names[i]) }
                    }
                }
                ForEach(groups.indices, id: \.self) { i in
                    Section(groups[i]) {
                        ForEach(1...3, id: \.self) { j in
                            NavigationLink(String(j * 5) + " 分钟") {
                                Listening(file: String(format: "%02d", i * 3 + j), title: groups[i])
                            }
                        }
                    }
                }
            }.navigationTitle("离线课程")
        }.navigationViewStyle(.stack)
    }
}

struct Listening: View {
    let file: String
    let title: String
    @State private var player = AVPlayer()
    var body: some View {
        VideoPlayer(player: player)
            .navigationTitle(title)
            .onAppear {
                guard let url = Bundle.main.url(forResource: file, withExtension: "mp3", subdirectory: "assets/guided") else { return }
                try? AVAudioSession.sharedInstance().setCategory(.playback)
                player.replaceCurrentItem(with: AVPlayerItem(url: url))
                player.seek(to: CMTime(seconds: file == "01" ? 4 : 3, preferredTimescale: 600))
                player.play()
            }
            .onDisappear { player.pause() }
    }
}
