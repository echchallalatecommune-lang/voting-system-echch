import React from 'react'
import { computeAgendaResults, formatDateTime, formatDuration, quorumInfo } from '../lib/session'

const resultBadge = (result, localeStrings) => {
  if (result === 'accepted') return <span className="badge badge-ok">{localeStrings.accepted}</span>
  if (result === 'rejected') return <span className="badge badge-no">{localeStrings.rejected}</span>
  if (result === 'tie') return <span className="badge badge-tie">{localeStrings.tie}</span>
  if (result === 'manual') return <span className="badge badge-none">{localeStrings.resultManual}</span>
  return <span className="badge badge-none">{localeStrings.noVotesYet}</span>
}

const voteLabel = (value, localeStrings) =>
  value === 'yes' ? localeStrings.yes : value === 'no' ? localeStrings.no : localeStrings.abstain

const SummaryPage = ({ members, agendas, events, timerStartTime, timerStopTime, timerSeconds, quorum, guests = [], localeStrings }) => {
  const presentCount = members.filter((member) => member.present).length
  const absentCount = members.filter((member) => (member.checkInTimes ?? []).length === 0).length

  const leftMembers = members.filter((m) => {
    const exitTimes = m.exitTimes ?? []
    const checkInTimes = m.checkInTimes ?? []
    if (exitTimes.length === 0) return false
    if (checkInTimes.length === 0) return true
    return Math.max(...exitTimes) > Math.max(...checkInTimes)
  })

  const guestsPresent = guests.filter((guest) => guest.present)
  const externalGuests = guests.filter((guest) => (guest.kind ?? 'external') !== 'employee')
  const employeeGuests = guests.filter((guest) => guest.kind === 'employee')
  const agendaResults = computeAgendaResults(members, agendas)
  const quorumState = quorum ? quorumInfo(quorum.count, quorum.total) : null

  // Guests' floor-taking is logged in the same timeline as the members' events,
  // so the session reads as one chronological record. It stays out of votes,
  // quorum and the printed minutes.
  const guestWordEvents = guests.flatMap((guest) =>
    (guest.wordTakes ?? []).map((at) => ({
      id: `guest-${guest.id}-${at}`,
      type: 'guestTookWord',
      timestamp: at,
      guest,
    })),
  )

  const visibleEvents = [...events.filter((event) => event.type !== 'voted'), ...guestWordEvents].sort(
    (a, b) => a.timestamp - b.timestamp,
  )

  const getEventText = (event) => {
    if (event.type === 'guestTookWord') return `${event.guest.name} ${localeStrings.tookWord}`
    if (event.type === 'joined') return `${event.memberName} ${localeStrings.joinedMeeting}`
    if (event.type === 'left') return `${event.memberName} ${localeStrings.leftMeeting}`
    if (event.type === 'voted') return `${event.memberName} ${localeStrings.votedEvent}`
    return `${event.memberName} ${localeStrings.tookWord}`
  }

  return (
    <div className="space-y-4">
      {/* Results per agenda point first: this is what the minutes are built from */}
      <section className="space-y-3">
        <h3 className="font-semibold text-lg">{localeStrings.result} — {localeStrings.agendaTitle}</h3>
        {agendaResults.length === 0 && <p className="text-slate-600">{localeStrings.noAgenda}</p>}
        {agendaResults.map((agenda) => (
          <div key={agenda.id} className="p-4 rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h4 className="font-semibold">{agenda.title}</h4>
              {resultBadge(agenda.result, localeStrings)}
            </div>
            <div className="space-y-1 text-sm">
              <div className="text-emerald-700">
                <strong>
                  {localeStrings.yes} ({agenda.voters.yes.length}):
                </strong>{' '}
                {agenda.voters.yes.length > 0 ? agenda.voters.yes.join('، ') : localeStrings.none}
              </div>
              <div className="text-rose-700">
                <strong>
                  {localeStrings.no} ({agenda.voters.no.length}):
                </strong>{' '}
                {agenda.voters.no.length > 0 ? agenda.voters.no.join('، ') : localeStrings.none}
              </div>
              <div className="text-slate-700">
                <strong>
                  {localeStrings.abstain} ({agenda.voters.abstain.length}):
                </strong>{' '}
                {agenda.voters.abstain.length > 0 ? agenda.voters.abstain.join('، ') : localeStrings.none}
              </div>
              <div className="text-slate-600 border-t border-slate-200 pt-2">
                {localeStrings.votesCast}: <strong>{agenda.cast}</strong> — {localeStrings.absoluteMajority}:{' '}
                <strong>{agenda.absoluteMajority}</strong>
              </div>
              {agenda.manual && <p className="hint">{localeStrings.specialMajorityNote}</p>}
              {agenda.changed.length > 0 && (
                <div className="text-amber-700">
                  <strong>{localeStrings.voteChanges}:</strong>{' '}
                  {agenda.changed
                    .map((item) => `${item.name} (${voteLabel(item.from, localeStrings)} → ${voteLabel(item.to, localeStrings)}${item.at ? ' ' + formatDateTime(item.at) : ''})`)
                    .join('، ')}
                </div>
              )}
              <div className="text-slate-600">
                <strong>
                  الأعضاء المنسحبون قبل التصويت ({agenda.departedVoters.length}):
                </strong>{' '}
                {agenda.departedVoters.length > 0 ? agenda.departedVoters.join('، ') : localeStrings.none}
              </div>
            </div>
          </div>
        ))}
        {agendaResults.length > 0 && <p className="hint">{localeStrings.votingRule}</p>}
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-emerald-100 rounded-xl border border-emerald-200 shadow-sm">
          <div className="text-slate-600">{localeStrings.totalPresent}</div>
          <div className="text-3xl font-bold text-emerald-700">{presentCount}</div>
        </div>
        <div className="p-4 bg-amber-100 rounded-xl border border-amber-200 shadow-sm">
          <div className="text-slate-600">{localeStrings.totalAbsent}</div>
          <div className="text-3xl font-bold text-amber-700">{absentCount}</div>
        </div>
        <div className="p-4 bg-rose-100 rounded-xl border border-rose-200 shadow-sm">
          <div className="text-slate-600">{localeStrings.leftRoom}</div>
          <div className="text-3xl font-bold text-rose-700">{leftMembers.length}</div>
        </div>
      </div>

      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h3 className="font-semibold">{localeStrings.guestsTitle}</h3>
          <span className="badge badge-none">
            {guestsPresent.length} / {guests.length} — {localeStrings.withoutVote}
          </span>
        </div>
        {guests.length === 0 ? (
          <p className="hint">{localeStrings.noGuests}</p>
        ) : (
          <div className="space-y-2 text-sm">
            {[
              { key: 'external', title: localeStrings.externalSection, list: externalGuests },
              { key: 'employee', title: localeStrings.employeeSection, list: employeeGuests },
            ]
              .filter((group) => group.list.length > 0)
              .map((group) => (
                <div key={group.key}>
                  <div className="font-semibold text-slate-700">{group.title}</div>
                  <ul className="list-disc pl-5">
                    {group.list.map((guest) => (
                      <li key={guest.id}>
                        {guest.name}
                        {[guest.institution, guest.role].filter(Boolean).length > 0 && (
                          <span className="text-slate-600">
                            {' '}
                            — {[guest.institution, guest.role].filter(Boolean).join(' — ')}
                          </span>
                        )}
                        <span className="text-slate-500">
                          {' '}
                          ({guest.present ? localeStrings.present : localeStrings.absent})
                        </span>
                        {(guest.wordTakes ?? []).length > 0 && (
                          <span className="text-amber-700">
                            {' — '}
                            {localeStrings.guestWordCount}: {guest.wordTakes.length}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        )}
      </div>

      <div className={`p-4 rounded-xl shadow-sm ${quorumState ? (quorumState.met ? 'quorum-ok' : 'quorum-check') : 'bg-white border border-slate-200'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{localeStrings.quorumTitle}</h3>
          {quorumState && (
            <span className={`badge ${quorumState.met ? 'badge-ok' : 'badge-tie'}`}>
              {quorumState.met
                ? localeStrings.quorumAboveHalf
                : `${localeStrings.quorumBelowHalf} — ${localeStrings.manualCheck}`}
            </span>
          )}
        </div>
        <p className="hint mt-2">{localeStrings.quorumSessionsNote}</p>
        {quorumState ? (
          <div className="mt-2 text-sm">
            {localeStrings.quorumLocked}: <strong>{quorumState.present}</strong> / {quorumState.total} —{' '}
            {localeStrings.quorumRequired}: <strong>{quorumState.required}</strong>{' '}
            <span className="hint">({formatDateTime(quorum.at)})</span>
          </div>
        ) : (
          <p className="hint mt-2">{localeStrings.quorumNote}</p>
        )}
      </div>

      <div className="p-4 bg-blue-50 rounded-xl border border-blue-200 shadow-sm">
        <h3 className="font-semibold mb-2">توقيت الدورة</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-600">وقت البدء: </span>
            <span className="font-semibold ml-2">{formatDateTime(timerStartTime)}</span>
          </div>
          <div>
            <span className="text-slate-600">وقت التوقف: </span>
            <span className="font-semibold ml-2">{formatDateTime(timerStopTime)}</span>
          </div>
          <div>
            <span className="text-slate-600">{localeStrings.duration}: </span>
            <span className="font-semibold ml-2">{formatDuration(timerSeconds)}</span>
          </div>
        </div>
      </div>

      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold mb-2">{localeStrings.leftMembers}</h3>
        {leftMembers.length === 0 ? (
          <p>{localeStrings.noOneLeft}</p>
        ) : (
          <ul className="list-disc pl-5">
            {leftMembers.map((member) => (
              <li key={member.id}>
                {member.name}{' '}
                <span className="text-sm text-slate-500">({formatDateTime(Math.max(...(member.exitTimes ?? [])))})</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold mb-2">{localeStrings.eventReport}</h3>
        {visibleEvents.length === 0 ? (
          <p>{localeStrings.noEvents}</p>
        ) : (
          <div className="space-y-2 text-sm">
            {visibleEvents.map((event, index) => (
              <div key={`${event.type}-${event.id}-${index}`} className="rounded-md bg-slate-50 p-3 border border-slate-200">
                <div className="font-medium">
                  {getEventText(event)}
                  {event.type === 'guestTookWord' && (
                    <span className="badge badge-none ml-2">
                      {event.guest.kind === 'employee' ? localeStrings.kindEmployee : localeStrings.kindExternal}
                    </span>
                  )}
                </div>
                {event.type === 'guestTookWord' &&
                  [event.guest.institution, event.guest.role].filter(Boolean).length > 0 && (
                    <div className="text-xs text-slate-600">
                      {[event.guest.institution, event.guest.role].filter(Boolean).join(' — ')}
                    </div>
                  )}
                <div className="text-slate-500 text-xs">{formatDateTime(event.timestamp)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default SummaryPage
