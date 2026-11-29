import { useTranslation } from 'react-i18next'
import { LegalDocument } from '../features/legal/LegalDocument'
import { TERMS, TERMS_EFFECTIVE, TERMS_INTRO, TERMS_UPDATED } from '../features/legal/termsOfService'

/** 서비스 이용약관. 로그인 전에도 볼 수 있어야 해서 공개 경로(/terms)로 둔다. */
export default function TermsOfServicePage() {
  const { t } = useTranslation()
  return (
    <LegalDocument
      title={t('legal.termsOfService')}
      intro={TERMS_INTRO}
      sections={TERMS}
      updatedAt={TERMS_UPDATED}
      effectiveAt={TERMS_EFFECTIVE}
    />
  )
}
