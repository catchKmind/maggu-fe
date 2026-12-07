import { toImageUrl } from '../../../shared/lib/imageUrl'

interface PostGridItemProps {
  /** 대표 사진. 없으면 본문 카드로 보여준다 */
  imageUrl: string | null | undefined
  content: string
  onClick: () => void
}

/** 마이페이지 글 격자 한 칸 (Figma: 내가 쓴 글 / 내 스크랩) - 사진이 있으면 사진, 없으면 본문 2줄 */
export function PostGridItem({ imageUrl, content, onClick }: PostGridItemProps) {
  return (
    <button type="button" onClick={onClick} className="h-[200px] overflow-hidden rounded-lg">
      {imageUrl ? (
        <img src={toImageUrl(imageUrl)} alt="" className="size-full object-cover" />
      ) : (
        // 사진 없는 글은 본문을 2줄까지만 잘라서 보여준다
        <span className="flex size-full items-center justify-center bg-purple-50 p-4">
          <span className="line-clamp-2 text-center text-14 leading-[1.4] font-semibold tracking-[-0.28px] wrap-anywhere text-purple-500">
            {content}
          </span>
        </span>
      )}
    </button>
  )
}
