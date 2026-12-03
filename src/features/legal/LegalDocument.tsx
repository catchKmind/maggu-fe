import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import type { PolicySection } from './types'

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M12.5 4.5 6 11l6.5 6.5" stroke="var(--color-icon-default)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Paragraphs({ lines }: { lines?: string[] }) {
  if (!lines) return null
  return (
    <>
      {lines.map((line) => (
        <p key={line} className="typo-body-s text-gray-700">
          {line}
        </p>
      ))}
    </>
  )
}

function Section({ section }: { section: PolicySection }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="typo-body-l-bold text-gray-800">{section.title}</h2>
      <Paragraphs lines={section.paragraphs} />
      {section.table && (
        <div className={`rounded-xl border border-gray-200 ${section.table.fit ? 'overflow-hidden' : 'overflow-x-auto'}`}>
          <table
            className={`w-full border-collapse text-left typo-label-s text-gray-700 ${section.table.fit ? 'table-fixed break-keep' : 'min-w-[320px]'}`}
          >
            <thead className="bg-gray-50 text-gray-800">
              <tr>
                {section.table.head.map((cell) => (
                  <th
                    key={cell}
                    scope="col"
                    className={`py-2 font-semibold ${section.table?.fit ? 'px-2' : 'px-3 whitespace-nowrap'}`}
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row) => (
                <tr key={row[0]} className="border-t border-gray-200 align-top">
                  {row.map((cell, i) => (
                    <td
                      key={i}
                      className={`py-2 ${section.table?.fit ? 'px-2 break-words' : 'px-3'} ${i === 0 ? `font-medium text-gray-800 ${section.table?.fit ? '' : 'whitespace-nowrap'}` : ''}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {section.items && (
        <ul className="flex list-disc flex-col gap-1 pl-5 typo-body-s text-gray-700">
          {section.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      <Paragraphs lines={section.after} />
    </section>
  )
}

interface LegalDocumentProps {
  title: string
  intro: string
  sections: PolicySection[]
  updatedAt: string
  effectiveAt: string
}

/** 개인정보처리방침·이용약관 공통 화면: 페이지 헤더 + 조항 목록 + 공고일/시행일 */
export function LegalDocument({ title, intro, sections, updatedAt, effectiveAt }: LegalDocumentProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <div className="flex flex-1 flex-col">
      {/* 페이지 헤더: 게시글 상세와 같은 스타일 (뒤로가기 + 제목). 본문을 스크롤해도 위에 남는다 */}
      <div className="sticky top-0 z-10 bg-white pt-[calc(var(--safe-top,0px)+7px)]">
        <div className="flex h-14 items-center gap-1 border-b border-[#eeeeee] px-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label={t('searchPage.back')}
            className="flex size-6 items-center justify-center"
          >
            <BackIcon />
          </button>
          <h1 className="typo-body-l-bold text-gray-700">{title}</h1>
        </div>
      </div>
      <article className="flex flex-col gap-8 px-4 pt-6 pb-[calc(var(--safe-bottom)+40px)]">
        <p className="typo-body-s text-gray-700">{intro}</p>
        {sections.map((section) => (
          <Section key={section.title} section={section} />
        ))}
        <p className="typo-body-xs text-gray-500">
          {t('legal.updatedAt', { date: updatedAt })} · {t('legal.effectiveAt', { date: effectiveAt })}
        </p>
      </article>
    </div>
  )
}
