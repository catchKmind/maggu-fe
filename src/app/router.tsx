import { createBrowserRouter, createHashRouter } from 'react-router-dom'
import { isNativeApp } from '../shared/lib/platform'
import Layout from './Layout'
import { RequireAuth, RedirectIfAuthed } from './routeGuards'
import MapPage from '../pages/MapPage'
import MapSearchPage from '../pages/MapSearchPage'
import CommunityPage from '../pages/CommunityPage'
import CommunitySearchPage from '../pages/CommunitySearchPage'
import CommunityComposePage from '../pages/CommunityComposePage'
import CommunityPostDetailPage from '../pages/CommunityPostDetailPage'
import MyPage from '../pages/MyPage'
import MyProfileEditPage from '../pages/MyProfileEditPage'
import MyActivityPage from '../pages/MyActivityPage'
import MyScrapsPage from '../pages/MyScrapsPage'
import MyStickersPage from '../pages/MyStickersPage'
import MyListsPage from '../pages/MyListsPage'
import MyListDetailPage from '../pages/MyListDetailPage'
import MyListEditPage from '../pages/MyListEditPage'
import LoginPage from '../pages/LoginPage'
import PlacePage from '../pages/PlacePage'
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage'
import TermsOfServicePage from '../pages/TermsOfServicePage'
import NotificationsPage from '../pages/NotificationsPage'
import NotificationSettingsPage from '../pages/NotificationSettingsPage'
import LanguageSettingsPage from '../pages/LanguageSettingsPage'

const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        path: 'login',
        element: (
          <RedirectIfAuthed>
            <LoginPage />
          </RedirectIfAuthed>
        ),
      },
      // 공개 장소 페이지: 검색엔진·AI 크롤러가 읽을 수 있도록 로그인 없이 연다.
      { path: 'places/:contentId', element: <PlacePage /> },
      // 이용약관·개인정보처리방침: 로그인 화면에서도 열 수 있도록 공개
      { path: 'terms', element: <TermsOfServicePage /> },
      { path: 'privacy', element: <PrivacyPolicyPage /> },
      {
        element: <RequireAuth />,
        children: [
          { index: true, element: <MapPage /> },
          { path: 'search', element: <MapSearchPage /> },
          { path: 'community', element: <CommunityPage /> },
          { path: 'community/search', element: <CommunitySearchPage /> },
          { path: 'community/write', element: <CommunityComposePage /> },
          { path: 'community/posts/:postId', element: <CommunityPostDetailPage /> },
          { path: 'my-page', element: <MyPage /> },
          { path: 'my-page/profile', element: <MyProfileEditPage /> },
          { path: 'my-page/activity', element: <MyActivityPage /> },
          { path: 'my-page/scraps', element: <MyScrapsPage /> },
          { path: 'my-page/stickers', element: <MyStickersPage /> },
          { path: 'my-page/lists', element: <MyListsPage /> },
          { path: 'my-page/lists/new', element: <MyListEditPage /> },
          { path: 'my-page/lists/:folderId', element: <MyListDetailPage /> },
          { path: 'my-page/lists/:folderId/edit', element: <MyListEditPage /> },
          { path: 'my-page/language', element: <LanguageSettingsPage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'notifications/settings', element: <NotificationSettingsPage /> },
          // 라우트는 여기에 추가
        ],
      },
    ],
  },
]

/**
 * 웹: BrowserRouter / 네이티브 앱(웹뷰): HashRouter
 * 웹뷰에서는 서버가 없어 히스토리 라우팅이 깨질 수 있으므로 해시 라우팅 사용.
 */
export const router = isNativeApp()
  ? createHashRouter(routes)
  : createBrowserRouter(routes)
