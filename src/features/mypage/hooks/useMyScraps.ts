import { useInfiniteQuery } from '@tanstack/react-query'
import { getFolderScraps, getFolders } from '../../community/api/folders'

const PAGE_SIZE = 20

/**
 * 내가 스크랩한 글. 스크롤하면 다음 페이지를 이어서 불러온다.
 * 서버에 '스크랩 전체' API는 없고 폴더별 목록만 있다. 앱의 스크랩 버튼은 폴더 없이 저장해서
 * 모두 기본 폴더에 들어가고, 폴더를 옮기는 화면도 없으므로 기본 폴더의 목록을 보여준다.
 */
export function useMyScraps() {
  return useInfiniteQuery({
    queryKey: ['myScraps'],
    queryFn: async ({ pageParam }) => {
      const folders = await getFolders()
      // 서버가 기본 폴더를 맨 앞에 정렬해서 준다. 혹시 표시가 없어도 첫 폴더를 쓴다
      const folder = folders.find((f) => f.isDefault) ?? folders[0]
      if (!folder) return null
      return getFolderScraps(folder.folderId, { page: pageParam, size: PAGE_SIZE })
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage?.hasNext ? lastPage.page + 1 : undefined),
  })
}
