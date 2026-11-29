import { useTranslation } from 'react-i18next'
import { LegalDocument } from '../features/legal/LegalDocument'
import {
  PRIVACY_POLICY,
  PRIVACY_POLICY_EFFECTIVE,
  PRIVACY_POLICY_INTRO,
  PRIVACY_POLICY_UPDATED,
} from '../features/legal/privacyPolicy'

/** 개인정보처리방침. 로그인 전에도 볼 수 있어야 해서 공개 경로(/privacy)로 둔다. */
export default function PrivacyPolicyPage() {
  const { t } = useTranslation()
  return (
    <LegalDocument
      title={t('legal.privacyPolicy')}
      intro={PRIVACY_POLICY_INTRO}
      sections={PRIVACY_POLICY}
      updatedAt={PRIVACY_POLICY_UPDATED}
      effectiveAt={PRIVACY_POLICY_EFFECTIVE}
    />
  )
}
