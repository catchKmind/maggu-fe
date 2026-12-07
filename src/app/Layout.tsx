import { Outlet } from 'react-router-dom'
import { GuestNotice } from './GuestNotice'

/**
 * 공통 레이아웃. 화면(지도 등)은 세이프에어리어까지 꽉 채우고,
 * 노치/홈바를 피해야 하는 UI는 각 컴포넌트에서 --safe-top/--safe-bottom을 직접 사용.
 * 데스크톱 브라우저(500px 이상)에서는 iPhone 기준 375×812 화면 프레임으로 가운데 표시하고,
 * 모바일 기기에서는 기존처럼 전체 화면으로 보인다.
 *
 * 데스크톱 프레임에서는 transform으로 프레임을 fixed 요소의 기준으로 만든다.
 * 그래서 하단바·바텀시트·하단 버튼 같은 fixed 요소가 브라우저 창이 아니라 프레임 안에 붙는다.
 * 스크롤은 프레임 자체가 아니라 안쪽 div에서 일어나야 fixed 요소가 스크롤에 같이 밀리지 않는다.
 */
export default function Layout() {
  return (
    <div className="flex min-h-dvh justify-center bg-gray-200 min-[500px]:items-center min-[500px]:py-6">
      <div className="flex min-h-dvh w-full max-w-[430px] flex-col bg-white min-[500px]:h-[812px] min-[500px]:min-h-0 min-[500px]:w-[375px] min-[500px]:max-w-[375px] min-[500px]:transform-[translateZ(0)] min-[500px]:overflow-hidden min-[500px]:rounded-[32px]">
        <div className="flex flex-1 flex-col min-[500px]:min-h-0 min-[500px]:overflow-y-auto">
          <Outlet />
        </div>
        <GuestNotice />
      </div>
    </div>
  )
}
