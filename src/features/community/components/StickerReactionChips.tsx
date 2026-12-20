import { toImageUrl } from '../../../shared/lib/imageUrl'
import type { StickerReactionItem } from '../api/posts.types'
import { useReactToPost } from '../hooks/useReactToPost'

interface StickerReactionChipsProps {
  postId: number
  reactions: StickerReactionItem[]
  /** 보여줄 최대 개수. 많이 받은 순으로 자른다. 없으면 전부 보여준다 */
  max?: number
}

/**
 * 게시글에 달린 스티커 반응 칩 (Figma: 스티커 공감 — 스티커 이미지 + 개수).
 * 칩을 누르면 그 스티커로 공감해 숫자가 1 늘고, 내가 이미 단 스티커(보라색)를 다시 누르면 내 공감만 취소된다.
 * 한 사람이 한 글에 여러 종류의 스티커를 달 수 있다 (서버: 게시글·사람·스티커 조합당 1개).
 */
export function StickerReactionChips({ postId, reactions, max }: StickerReactionChipsProps) {
  const reactToPost = useReactToPost()
  const sorted = [...reactions].sort((a, b) => b.count - a.count)
  const visible = max === undefined ? sorted : sorted.slice(0, max)

  return (
    <>
      {visible.map((reaction) => (
        <button
          key={reaction.stickerId}
          type="button"
          onClick={() => reactToPost.mutate({ postId, stickerId: reaction.stickerId })}
          disabled={reactToPost.isPending}
          aria-pressed={reaction.reactedByMe}
          // 내가 단 스티커는 보라 테두리·배경으로 강조한다 (Figma: 스티커 공감 칩 selected)
          className={`flex h-7 shrink-0 items-center gap-1 rounded-[10px] border px-2 disabled:opacity-60 ${
            reaction.reactedByMe ? 'border-purple-400 bg-purple-50' : 'border-gray-200 bg-gray-50'
          }`}
        >
          <img src={toImageUrl(reaction.imageUrl)} alt="" className="size-5 shrink-0 object-contain" />
          <span className={`typo-body-m ${reaction.reactedByMe ? 'text-purple-400' : 'text-gray-800'}`}>
            {reaction.count}
          </span>
        </button>
      ))}
    </>
  )
}
