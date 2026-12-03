/** 개인정보처리방침·이용약관 본문 데이터 형식 */

export interface PolicyTable {
  head: string[]
  rows: string[][]
  /** 열이 많은 표: 모든 칸을 줄바꿈해서 가로 스크롤 없이 화면 폭에 맞춘다 */
  fit?: boolean
}

export interface PolicySection {
  title: string
  paragraphs?: string[]
  items?: string[]
  table?: PolicyTable
  /** 표·목록 뒤에 붙는 문단 */
  after?: string[]
}
