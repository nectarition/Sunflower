import styled from '@emotion/styled'
import { CheckIcon, DotsThreeIcon, MinusIcon } from '@phosphor-icons/react'
import { useMemo } from 'react'
import IconLabel from './IconLabel'

interface Props {
  isAdmitted: boolean | null | undefined
}
const AdmissionStatusLabel: React.FC<Props> = props => {
  const status = useMemo(() => {
    if (props.isAdmitted === true) {
      return {
        className: 'success',
        text: '入場済',
        icon: <CheckIcon />
      }
    }
    if (props.isAdmitted === false) {
      return {
        className: 'pending',
        text: '未入場',
        icon: <MinusIcon />
      }
    }
    if (props.isAdmitted === null) {
      return {
        className: 'pending',
        text: '未設定',
        icon: <DotsThreeIcon />
      }
    }
    return {
      className: 'pending',
      text: '取得中',
      icon: <DotsThreeIcon />
    }
  }, [props.isAdmitted])
  
  return (
    status
      ? <Container className={status.className}>
        <IconLabel
          icon={status.icon}
          label={status.text} />
      </Container>
      : null
  )
}

export default AdmissionStatusLabel

const Container = styled.span`
  display: inline-block;
  padding: 3px 6px;
  border-radius: 5px;
  font-weight: 500;
  color: #fff;

  &.success {
    border: 1px solid #2b9a45;
    color: #2b9a45;
    background-color: #e2f3e6;
  }

  &.pending {
    border: 1px solid #808080;
    color: #808080;
    background-color: #f0f0f0;
  }
`
