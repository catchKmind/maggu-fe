import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.maggu.app',
  appName: 'Maggu',
  webDir: 'dist',
  plugins: {
    /**
     * 앱 안의 화면 출처는 capacitor://localhost라서, 그대로 요청하면 백엔드·S3의 CORS에 막힌다(백엔드엔 CORS 설정이 없음).
     * 이걸 켜면 fetch/axios 요청이 웹뷰가 아니라 네이티브에서 나가서 CORS를 거치지 않는다.
     */
    CapacitorHttp: {
      enabled: true,
    },
  },
}

export default config
