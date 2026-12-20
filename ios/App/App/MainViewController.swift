import Capacitor

/// 앱 안에 직접 넣은 플러그인(AppleSignInPlugin)을 등록하기 위한 브리지 화면.
/// Main.storyboard의 첫 화면이 이 클래스를 쓴다.
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(AppleSignInPlugin())
    }
}
