import Foundation
import Capacitor
import AuthenticationServices

/// 앱(iOS)용 Apple 로그인 플러그인.
/// 웹은 Apple JS SDK 팝업을 쓰고, 앱에서는 이 플러그인으로 iOS 기본 Apple 로그인 창을 띄운다.
/// JS 쪽: src/shared/lib/appleSignIn/native.ts
@objc(AppleSignInPlugin)
public class AppleSignInPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppleSignInPlugin"
    public let jsName = "AppleSignIn"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "authorize", returnType: CAPPluginReturnPromise),
    ]

    private var pendingCall: CAPPluginCall?

    @objc func authorize(_ call: CAPPluginCall) {
        if pendingCall != nil {
            call.reject("이미 Apple 로그인이 진행 중입니다", "IN_PROGRESS")
            return
        }
        pendingCall = call

        DispatchQueue.main.async {
            let request = ASAuthorizationAppleIDProvider().createRequest()
            request.requestedScopes = [.fullName, .email]
            if let nonce = call.getString("nonce") {
                request.nonce = nonce
            }

            let controller = ASAuthorizationController(authorizationRequests: [request])
            controller.delegate = self
            controller.presentationContextProvider = self
            controller.performRequests()
        }
    }

    private func finish() -> CAPPluginCall? {
        let call = pendingCall
        pendingCall = nil
        return call
    }
}

extension AppleSignInPlugin: ASAuthorizationControllerDelegate {
    public func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let call = finish() else { return }

        guard
            let credential = authorization.credential as? ASAuthorizationAppleIDCredential,
            let tokenData = credential.identityToken,
            let identityToken = String(data: tokenData, encoding: .utf8),
            let codeData = credential.authorizationCode,
            let authorizationCode = String(data: codeData, encoding: .utf8)
        else {
            call.reject("Apple 로그인 정보를 받지 못했습니다", "INVALID_CREDENTIAL")
            return
        }

        var result: JSObject = [
            "identityToken": identityToken,
            "authorizationCode": authorizationCode,
        ]
        // 이름·이메일은 Apple이 처음 로그인할 때만 준다
        if let givenName = credential.fullName?.givenName { result["givenName"] = givenName }
        if let familyName = credential.fullName?.familyName { result["familyName"] = familyName }
        if let email = credential.email { result["email"] = email }
        call.resolve(result)
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        guard let call = finish() else { return }

        if let authError = error as? ASAuthorizationError, authError.code == .canceled {
            call.reject("Apple 로그인을 취소했습니다", "CANCELED")
        } else {
            call.reject(error.localizedDescription, "FAILED", error)
        }
    }
}

extension AppleSignInPlugin: ASAuthorizationControllerPresentationContextProviding {
    public func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        return bridge?.webView?.window ?? ASPresentationAnchor()
    }
}
