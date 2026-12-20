import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deletePlaceScraps } from '../api/placeScraps'

/** 한 리스트에 담긴 장소 다중 삭제. 지운 뒤 그 리스트의 장소 목록을 다시 불러온다 */
export function useDeletePlaceScraps() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ placeFolderId, placeScrapIds }: { placeFolderId: number; placeScrapIds: number[] }) =>
      deletePlaceScraps({ placeFolderId, placeScrapIds }),
    onSuccess: (_data, { placeFolderId }) => {
      queryClient.invalidateQueries({ queryKey: ['placeFolderScraps', placeFolderId] })
    },
  })
}
