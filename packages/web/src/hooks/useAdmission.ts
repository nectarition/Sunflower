import { useCallback } from 'react'
import useFetch from './useFetch'
import type { AdmissionProperty } from 'soleil'

interface IUseAdmission {
  setAdmissionPropertiesAsync: (eventId: string, sockbaseEventId: string | null, admissionProperties: AdmissionProperty[], abort: AbortController) => Promise<void>
}

const useAdmission = (): IUseAdmission => {
  const { postAsync } = useFetch()
  const setAdmissionPropertiesAsync = useCallback(async (eventId: string, sockbaseEventId: string | null, admissionProperties: AdmissionProperty[], abort: AbortController) => {
    await postAsync(`/events/${eventId}/admission-properties`, {
      sockbaseEventId,
      admissionProperties
    }, { requiredAuthorize: true, abort })
  }, [postAsync])

  return {
    setAdmissionPropertiesAsync
  }
}

export default useAdmission
