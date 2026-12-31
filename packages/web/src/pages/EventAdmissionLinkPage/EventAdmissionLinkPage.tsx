import { FloppyDiskIcon } from '@phosphor-icons/react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import FormButton from '../../components/Form/FormButton'
import FormItem from '../../components/Form/FormItem'
import FormLabel from '../../components/Form/FormLabel'
import FormSection from '../../components/Form/FormSection'
import FormTextarea from '../../components/Form/FormTextarea'
import BlinkField from '../../components/parts/BlinkField'
import Breadcrumbs from '../../components/parts/Breadcrumbs'
import IconLabel from '../../components/parts/IconLabel'
import useAdmission from '../../hooks/useAdmission'
import useEvent from '../../hooks/useEvent'
import DefaultLayout from '../../layouts/DefaultLayout/DefaultLayout'
import type { SoleilEvent } from 'soleil'

const EventAdmissionLinkPage: React.FC = () => {
  const { code } = useParams()
  const { getEventByCodeAsync } = useEvent()
  const { setAdmissionPropertiesAsync } = useAdmission()

  const [event, setEvent] = useState<SoleilEvent>()
  const [payload, setPayload] = useState('')

  const handleSave = useCallback(() => {
    if (!code || !payload || payload.trim().length === 0) return
    const lines = payload.split('\n').map(line => line.trim()).filter(line => line.length > 0)
    if (lines.length < 2) {
      toast.error('設定ファイルの形式が正しくありません')
      return
    }
    const sockbaseEventId = lines[0]
    const admissionProperties = lines.slice(1)
      .map(line => {
        const [code, hashId] = line.split('\t')
        return { code, hashId }
      })
    const abort = new AbortController()
    setAdmissionPropertiesAsync(code, sockbaseEventId, admissionProperties, abort)
      .then(() => toast.success('保存しました'))
      .catch(() => toast.error('保存に失敗しました'))
  }, [payload, code, setAdmissionPropertiesAsync])

  useEffect(() => {
    if (!code) return
    const abort = new AbortController()
    getEventByCodeAsync(code, abort)
      .then(setEvent)
      .catch(err => { throw err })
    return () => abort.abort()
  }, [code, getEventByCodeAsync])

  return (
    <DefaultLayout>
      <Breadcrumbs>
        <li><Link to="/">ホーム</Link></li>
        <li><Link to={`/events/${code}`}>{event?.name ?? <BlinkField />}</Link></li>
      </Breadcrumbs>
      <h1>入場状態連携設定</h1>
      <p>
        このページでは Sockbase の入場状態を出席簿で閲覧するための設定を行えます。
      </p>

      <h3>設定ファイル (TSV 形式)</h3>
      <p>
        1 行目: <code>Sockbase イベント ID</code><br />
        2 行目以降: <code>封筒コード\tSockbase 申し込みID</code>
      </p>

      <FormSection>
        <FormItem>
          <FormLabel>設定ファイル</FormLabel>
          <FormTextarea
            onChange={e => setPayload(e.target.value)}
            value={payload} />
        </FormItem>
      </FormSection>
      <FormSection>
        <FormItem>
          <FormButton
            $inlined
            onClick={handleSave}>
            <IconLabel
              icon={<FloppyDiskIcon />}
              label="保存" />
          </FormButton>
        </FormItem>
      </FormSection>
    </DefaultLayout>
  )
}

export default EventAdmissionLinkPage
