import type { ReportReason } from '../api/reports.types'

/** 게시글·댓글 더보기 바텀시트에서 같이 쓰는 신고 사유와 행 스타일 */
export const REPORT_REASONS: { key: ReportReason; labelKey: string }[] = [
  { key: 'HATE', labelKey: 'report.hate' },
  { key: 'HARASSMENT', labelKey: 'report.harassment' },
  { key: 'INAPPROPRIATE', labelKey: 'report.inappropriate' },
]

export const ROW_CLASS = 'flex items-center justify-between rounded-2xl bg-gray-50 px-4 py-4 text-left text-16'
