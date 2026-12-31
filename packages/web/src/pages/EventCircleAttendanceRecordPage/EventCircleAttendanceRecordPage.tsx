import styled from '@emotion/styled'
import { ArrowClockwiseIcon, CheckIcon, SpinnerIcon, XIcon } from '@phosphor-icons/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import FormButton from '../../components/Form/FormButton'
import FormCheckbox from '../../components/Form/FormCheckbox'
import FormInput from '../../components/Form/FormInput'
import FormItem from '../../components/Form/FormItem'
import FormLabel from '../../components/Form/FormLabel'
import FormSection from '../../components/Form/FormSection'
import AdmissionStatusLabel from '../../components/parts/AdmissionStatusLabel'
import AttendStatusLabel from '../../components/parts/AttendStatusLabel'
import BlinkField from '../../components/parts/BlinkField'
import Breadcrumbs from '../../components/parts/Breadcrumbs'
import IconLabel from '../../components/parts/IconLabel'
import useCircle from '../../hooks/useCircle'
import useEvent from '../../hooks/useEvent'
import DefaultLayout from '../../layouts/DefaultLayout/DefaultLayout'
import type { SoleilCircleAppModel, SoleilCircleStatus, SoleilEvent } from 'soleil'

const statusBackgroundColors: Record<SoleilCircleStatus, string> = {
  Attend: '#e2f3e6',
  Absent: '#fbe2e4',
  None: 'auto'
}

const normalizeSearchText = (text: string) => text.replace(/[\s-,]+/g, '').toLocaleLowerCase()

const EventCircleAttendanceRecordPage: React.FC = () => {
  const { code } = useParams()
  const { getEventByCodeAsync } = useEvent()
  const { updateCircleStatusByCodeAsync, getCirclesByEventCodeAsync } = useCircle()

  const [event, setEvent] = useState<SoleilEvent>()
  const [circles, setCircles] = useState<Record<string, SoleilCircleAppModel>>()

  const [forceAttendanceCheck, setForceAttendanceCheck] = useState(false)
  const [isShowUnregistered, setIsShowUnregistered] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const filteredCircles = useMemo(() => {
    if (!circles) return null
    const normalizedSearchQuery = normalizeSearchText(searchQuery)
    return Object.entries(circles)
      .filter(([, circle]) => !isEditMode || !isShowUnregistered || circle.status === 'None')
      .filter(([, circle]) => normalizeSearchText(circle.name).includes(normalizedSearchQuery)
        || normalizeSearchText(circle.spaceNumber).includes(normalizedSearchQuery))
      .reduce((acc, [code, circle]) => ({ ...acc, [code]: circle }), {} as Record<string, SoleilCircleAppModel>)
  }, [circles, isShowUnregistered, isEditMode, searchQuery])

  const totalCircles = useMemo(() => Object.keys(circles ?? {}).length, [circles])
  const attendedCircles = useMemo(() => Object.values(circles ?? {}).filter(c => c.status !== 'None').length, [circles])

  const updateStatus = useCallback((circleCode: string, status: SoleilCircleStatus) => {
    if (!circles) return
    
    const abort = new AbortController()

    const circle = circles[circleCode]
    
    if (!forceAttendanceCheck) {
      const promptText = '【一覧からの出欠登録には主催の許可が必要です】\n'
        + '主催に制限解除コードを確認し入力してください。\n'
        + '\n'
        + '※一度承認した後は再読み込みするまでこのダイアログは表示されません。'
      if (prompt(promptText) !== '承認') {
        toast.error('操作をキャンセルしました')
        return
      }
      setForceAttendanceCheck(true)
    }

    updateCircleStatusByCodeAsync(circleCode, status, abort)
      .then(() => {
        toast.success('状態を更新しました')
        setCircles(s => (s && {
          ...s,
          [circleCode]: {
            ...circle,
            status,
            updatedAt: new Date().getTime()
          }
        }))
      })
      .catch(err => { throw err })
  }, [circles, forceAttendanceCheck, updateCircleStatusByCodeAsync])

  const handleRefresh = useCallback(() => {
    if (!code) return
    const abort = new AbortController()
    getCirclesByEventCodeAsync(code, abort)
      .then(setCircles)
      .catch(err => { throw err })
  }, [code, getCirclesByEventCodeAsync])

  useEffect(() => {
    if (!code) return
    const abort = new AbortController()
    getEventByCodeAsync(code, abort)
      .then(setEvent)
      .catch(err => { throw err })
    return () => abort.abort()
  }, [code, getEventByCodeAsync])

  useEffect(() => {
    if (!code) return
    const abort = new AbortController()
    getCirclesByEventCodeAsync(code, abort)
      .then(setCircles)
      .catch(err => { throw err })
  }, [code, getCirclesByEventCodeAsync])

  return (
    <DefaultLayout>
      <Breadcrumbs>
        <li><Link to="/">メニュー</Link></li>
        <li><Link to={`/events/${code}`}>{event?.name ?? <BlinkField />}</Link></li>
      </Breadcrumbs>

      <h1>出席簿</h1>

      <FormSection>
        <FormItem>
          <FormButton
            $inlined
            onClick={handleRefresh}>
            <IconLabel
              icon={<ArrowClockwiseIcon />}
              label="更新" />
          </FormButton>
        </FormItem>
      </FormSection>

      <FormSection>
        <FormItem $inlined>
          <FormCheckbox
            checked={isEditMode}
            inlined={true}
            label="出欠編集モード"
            name="attendanceMode"
            onChange={checked => setIsEditMode(checked)} />
          <FormCheckbox
            checked={isShowUnregistered}
            disabled={!isEditMode}
            inlined={true}
            label="未提出のみ表示"
            name="showUnregistered"
            onChange={checked => setIsShowUnregistered(checked)} />
        </FormItem>
      </FormSection>

      <ul>
        <li>提出済: {attendedCircles} / {totalCircles} サークル ({totalCircles > 0 ? ((attendedCircles / totalCircles) * 100).toFixed(2) : '0.00'}%)</li>
        <li>未提出: {totalCircles - attendedCircles} / {totalCircles} サークル</li>
      </ul>

      <FormSection>
        <FormItem>
          <FormLabel>検索 (配置番号, サークル名)</FormLabel>
          <FormInput
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="検索 (配置番号, サークル名)"
            value={searchQuery} />
        </FormItem>
      </FormSection>

      <table>
        <thead>
          <tr>
            {!isEditMode && <th />}
            <th>配置番号</th>
            <th>サークル名</th>
            <th>入場</th>
            {event?.isConfiguredAdmissionLink && <th>出欠</th>}
            {!isShowUnregistered && <th>更新日時</th>}
            <th>封筒コード</th>
            {isEditMode && <th />}
          </tr>
        </thead>
        <tbody>
          {!filteredCircles && (
            <tr>
              <td colSpan={7}>サークルリストを取得中です</td>
            </tr>
          )}
          {filteredCircles && Object.keys(filteredCircles).length === 0 && (
            <tr>
              <td colSpan={7}>該当するサークルが存在しません</td>
            </tr>
          )}
          {filteredCircles && Object.entries(filteredCircles).map(([id, c]) => (
            <StatusRow
              key={id}
              statusColor={statusBackgroundColors[c.status ?? 'None']}>
              {!isEditMode && (
                <td>
                  <FormButton
                    disabled={c.status !== 'None'}
                    onClick={() => updateStatus(id, 'Attend')}
                    size="small">
                    <IconLabel 
                      icon={<CheckIcon />} 
                      label="出席" />
                  </FormButton>
                </td>
              )}
              <td>{c.spaceNumber}</td>
              <td>{c.name}</td>
              <td><AdmissionStatusLabel isAdmitted={c.isAdmitted} /></td>
              {event?.isConfiguredAdmissionLink && <td><AttendStatusLabel status={c.status} /></td>}
              {!isShowUnregistered && <td>{c.updatedAt && new Date(c.updatedAt).toLocaleString()}</td>}
              <td>{id}</td>
              {isEditMode && (
                <td>
                  {c.status === 'None' && (
                    <FormItem $inlined>
                      <FormButton
                        color="success"
                        onClick={() => updateStatus(id, 'Attend')}
                        size="small">
                        <IconLabel 
                          icon={<CheckIcon />} 
                          label="出席" />
                      </FormButton>
                      <FormButton
                        color="danger"
                        onClick={() => updateStatus(id, 'Absent')}
                        size="small">
                        <IconLabel
                          icon={<XIcon />}
                          label="欠席" />
                      </FormButton>
                    </FormItem>
                  )}
                  {c.status !== 'None' && (
                    <FormButton
                      onClick={() => updateStatus(id, 'None')}
                      size="small">
                      <IconLabel 
                        icon={<SpinnerIcon />} 
                        label="登録解除" />
                    </FormButton>
                  )}
                </td>
              )}
            </StatusRow>
          ))}
        </tbody>
      </table>
    </DefaultLayout>
  )
}

export default EventCircleAttendanceRecordPage

// セルの縞模様 (index.scss) が行の背景を隠すため、td 側に指定する
const StatusRow = styled.tr<{ statusColor: string }>`
  td {
    background-color: ${props => props.statusColor} !important;
  }
`
