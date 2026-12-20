import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deletePlaceFolders } from '../api/placeFolders'

/** 리스트(폴더) 다중 삭제. 지운 뒤 리스트 목록과 장소 목록을 다시 불러온다 */
export function useDeletePlaceFolders() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (placeFolderIds: number[]) => deletePlaceFolders({ placeFolderIds }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placeFolders'] })
      queryClient.invalidateQueries({ queryKey: ['placeFolderScraps'] })
    },
  })
}
