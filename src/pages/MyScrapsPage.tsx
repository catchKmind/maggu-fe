import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MyPageHeader } from '../features/mypage/components/MyPageHeader'
import { EmptyState } from '../features/mypage/components/EmptyState'
import { PostGridItem } from '../features/mypage/components/PostGridItem'
import { useMyScraps } from '../features/mypage/hooks/useMyScraps'
import { useLoadMoreOnVisible } from '../shared/hooks/useLoadMoreOnVisible'
import bookmarkIcon from '../assets/mypage/icon_bookmark.svg'

/** 마이페이지 > 내 스크랩 (Figma: 마이페이지-내 스크랩 / 빈 상태). 레이아웃은 내가 쓴 글과 같다 */
export default function MyScrapsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const scrapsQuery = useMyScraps()
  const posts = scrapsQuery.data?.pages.flatMap((page) => page?.content ?? []) ?? []
  const totalCount = scrapsQuery.data?.pages[0]?.totalElements ?? 0

  const loadMoreRef = useLoadMoreOnVisible(
    () => void scrapsQuery.fetchNextPage(),
    scrapsQuery.hasNextPage && !scrapsQuery.isFetchingNextPage,
  )

  return (
    <div className="flex flex-1 flex-col pt-[var(--safe-top,0px)]">
      <MyPageHeader title={t('myPage.myScraps')} />

      {scrapsQuery.isLoading && <p className="px-5 py-8 text-center typo-body-m text-gray-400">{t('myPage.loading')}</p>}
      {scrapsQuery.isError && <p className="px-5 py-8 text-center typo-body-m text-gray-400">{t('myPage.scrapsError')}</p>}

      {scrapsQuery.isSuccess &&
        (posts.length === 0 ? (
          <EmptyState
            icon={bookmarkIcon}
            title={t('myPage.emptyScrapsTitle')}
            description={t('myPage.emptyScrapsDescription')}
            actionLabel={t('myPage.browseCommunity')}
            onAction={() => navigate('/community')}
            topPadding={200}
          />
        ) : (
          <>
            <p className="px-4 pt-5 typo-body-m text-gray-500">
              {t('myPage.scrapCountLabel')} <span className="text-purple-500">{totalCount}</span>
            </p>
            <div className="grid grid-cols-2 gap-2 p-4">
              {posts.map((post) => (
                <PostGridItem
                  key={post.postId}
                  imageUrl={post.imageUrls[0]}
                  content={post.content}
                  onClick={() => navigate(`/community/posts/${post.postId}`)}
                />
              ))}
            </div>
          </>
        ))}

      {/* 맨 아래에 닿으면 다음 페이지를 불러온다 */}
      <div ref={loadMoreRef} className="h-px" />
      {scrapsQuery.isFetchingNextPage && (
        <p className="px-5 py-4 text-center typo-body-s text-gray-400">{t('myPage.loading')}</p>
      )}
    </div>
  )
}
