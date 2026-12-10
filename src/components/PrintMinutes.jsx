import React from 'react'
import { computeAgendaResults, formatDate, formatDateTime, formatDuration, quorumInfo } from '../lib/session'

// One time per line inside the cell: a member who came back gets one line per movement.
const TimeCell = ({ times, empty = '—' }) => {
  const list = (times ?? []).filter(Boolean)
  if (list.length === 0) return <>{empty}</>
  return (
    <>
      {list.map((time, index) => (
        <div key={index} style={{ lineHeight: 1.6, whiteSpace: 'nowrap' }}>
          {formatDateTime(time)}
        </div>
      ))}
    </>
  )
}

// Printable draft of the session minutes. Hidden on screen, visible when printing.
const PrintMinutes = ({ members, agendas, sessionName, sessionDate, timerStartTime, timerStopTime, timerSeconds, quorum, guests = [], localeStrings }) => {
  const externalGuests = guests.filter((guest) => (guest.kind ?? 'external') !== 'employee')
  const agendaResults = computeAgendaResults(members, agendas)
  const quorumState = quorum ? quorumInfo(quorum.count, quorum.total) : null

  return (
    <div className="print-only minutes" dir="rtl">
      <h1>المملكة المغربية — جماعة الشلالات — مجلس الجماعة</h1>
      <h2>{localeStrings.minutesTitle}</h2>

      <div className="meta">
        <div>
          <strong>الدورة:</strong> {sessionName || '—'}
        </div>
        <div>
          <strong>{localeStrings.sessionDate}:</strong> {formatDate(sessionDate) || '—'}
        </div>
        <div>
          <strong>{localeStrings.openedAt}:</strong> {formatDateTime(timerStartTime)} —{' '}
          <strong>{localeStrings.closedAt}:</strong> {formatDateTime(timerStopTime)} —{' '}
          <strong>{localeStrings.duration}:</strong> {formatDuration(timerSeconds)}
        </div>
        <div>
          <strong>{localeStrings.quorumTitle}:</strong>{' '}
          {quorumState
            ? `${localeStrings.quorumLocked}: ${quorumState.present} من ${quorumState.total} (${localeStrings.quorumRequired}: ${quorumState.required}) — ${
                quorumState.met ? localeStrings.quorumAboveHalf : `${localeStrings.quorumBelowHalf} — ${localeStrings.manualCheck}`
              }`
            : `${localeStrings.quorumPresent}: ${members.filter((m) => m.present).length} من ${members.length}`}
        </div>
        <div>ملاحظة: النصاب كيتحسب يدويا حسب المادتين 42 و37 (الدعوة الثانية والموعد الموالي والدورة الاستثنائية عند التأجيل كيتعقدو كيفما كان عدد الحاضرين).</div>
      </div>

      <h3>لائحة الأعضاء والحضور</h3>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>{localeStrings.memberName}</th>
            <th>{localeStrings.status}</th>
            <th>{localeStrings.checkIn}</th>
            <th>{localeStrings.exit}</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member, index) => (
            <tr key={member.id}>
              <td>{index + 1}</td>
              <td>{member.name}</td>
              <td>{member.present ? localeStrings.present : (member.checkInTimes ?? []).length > 0 ? localeStrings.leftRoom : localeStrings.absent}</td>
              <td>
                <TimeCell times={member.checkInTimes} />
              </td>
              <td>
                <TimeCell times={member.exitTimes} empty={(member.checkInTimes ?? []).length > 0 ? '-----' : '—'} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>{localeStrings.externalSection} ({localeStrings.withoutVote})</h3>
      {externalGuests.length === 0 ? (
        <p>لا يوجد.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>{localeStrings.memberName}</th>
              <th>{localeStrings.guestInstitution}</th>
              <th>{localeStrings.guestRole}</th>
              <th>{localeStrings.status}</th>
              <th>{localeStrings.checkIn}</th>
              <th>{localeStrings.exit}</th>
            </tr>
          </thead>
          <tbody>
            {externalGuests.map((guest, index) => (
              <tr key={guest.id}>
                <td>{index + 1}</td>
                <td>{guest.name}</td>
                <td>{guest.institution || '—'}</td>
                <td>{guest.role || '—'}</td>
                <td>{guest.present ? localeStrings.present : localeStrings.absent}</td>
                <td>
                  <TimeCell times={guest.checkInTimes} />
                </td>
                <td>
                  <TimeCell times={guest.exitTimes} empty={(guest.checkInTimes ?? []).length > 0 ? '-----' : '—'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h3>المداولات والتصويت</h3>
      {agendaResults.length === 0 && <p>لا توجد نقط مدرجة.</p>}
      {agendaResults.map((agenda, index) => (
        <div key={agenda.id} className="point">
          <p>
            <strong>
              النقطة {index + 1}: {agenda.title}
            </strong>
          </p>
          <p>
            {localeStrings.yes} ({agenda.voters.yes.length}): {agenda.voters.yes.join('، ') || '—'}
          </p>
          <p>
            {localeStrings.no} ({agenda.voters.no.length}): {agenda.voters.no.join('، ') || '—'}
          </p>
          <p>
            {localeStrings.abstain} ({agenda.voters.abstain.length}): {agenda.voters.abstain.join('، ') || '—'}
          </p>
          <p>
            <strong>{localeStrings.result}:</strong>{' '}
            {agenda.result === 'accepted'
              ? localeStrings.accepted
              : agenda.result === 'rejected'
                ? localeStrings.rejected
                : agenda.result === 'tie'
                  ? localeStrings.tie
                  : agenda.result === 'manual'
                    ? `${localeStrings.resultManual} (المادة 43: أغلبية خاصة)`
                    : localeStrings.noVotesYet}{' '}
            ({localeStrings.votesCast}: {agenda.cast} — {localeStrings.absoluteMajority}: {agenda.absoluteMajority})
          </p>
          {agenda.departedVoters.length > 0 && (
            <p>أعضاء منسحبون قبل التصويت: {agenda.departedVoters.join('، ')}</p>
          )}
        </div>
      ))}

      <div className="signatures">
        <div>{localeStrings.president}</div>
        <div>{localeStrings.secretary}</div>
      </div>

      <div className="draft-note">{localeStrings.minutesDraft}</div>
    </div>
  )
}

export default PrintMinutes