import React from 'react'

const formatDateTime = (timestamp) => {
  if (!timestamp) return '--:--:--'
  const date = new Date(timestamp)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

const SummaryPage = ({ members, agendas, events, timerStartTime, timerStopTime, localeStrings }) => {
  const presentCount = members.filter((member) => member.present).length
  const absentCount = members.filter((member) => (member.checkInTimes ?? []).length === 0).length

  // Only count as "definitely left" if their last action was an exit (didn't come back)
  const leftMembers = members.filter((m) => {
    const exitTimes = m.exitTimes ?? []
    const checkInTimes = m.checkInTimes ?? []
    if (exitTimes.length === 0) return false // no exits at all
    if (checkInTimes.length === 0) return true // exits but no check-ins
    
    // Check if last action was an exit (not a check-in after exit)
    const lastCheckIn = checkInTimes[checkInTimes.length - 1]
    const lastExit = exitTimes[exitTimes.length - 1]
    
    return lastExit > lastCheckIn // only if last action was exit
  })

  const agendaResults = agendas.map((agenda) => {
    const voters = { yes: [], no: [], abstain: [] }
    const departedVoters = []
    const voteStartTimes = members
      .map((member) => member.voteTimes?.[agenda.id])
      .filter((timestamp) => Number.isFinite(timestamp))
    const votingStartedAt = voteStartTimes.length > 0 ? Math.min(...voteStartTimes) : null

    members.forEach((m) => {
      const vote = m.votes?.[agenda.id]
      if (vote && voters[vote]) {
        voters[vote].push(m.name)
      }

      if (votingStartedAt === null) return
      const priorCheckIns = (m.checkInTimes ?? []).filter((timestamp) => timestamp < votingStartedAt)
      const priorExits = (m.exitTimes ?? []).filter((timestamp) => timestamp < votingStartedAt)
      const lastCheckIn = priorCheckIns.length > 0 ? Math.max(...priorCheckIns) : 0
      const lastExit = priorExits.length > 0 ? Math.max(...priorExits) : 0
      if (lastExit > lastCheckIn) departedVoters.push(m.name)
    })
    return { ...agenda, voters, departedVoters }
  })

  const sortedEvents = [...events].sort((a, b) => a.timestamp - b.timestamp)
  const getEventText = (event) => {
    if (event.type === 'joined') return `${event.memberName} ${localeStrings.joinedMeeting}`
    if (event.type === 'left') return `${event.memberName} ${localeStrings.leftMeeting}`
    return `${event.memberName} ${localeStrings.tookWord}`
  }

  return (
    <div className="space-y-4">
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

      <div className="p-4 bg-blue-50 rounded-xl border border-blue-200 shadow-sm">
        <h3 className="font-semibold mb-2"> توقيت الدورة</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-600">وقت البدء: </span>
            <span className="font-semibold ml-2">{formatDateTime(timerStartTime)}</span>
          </div>
          <div>
            <span className="text-slate-600">وقت التوقف: </span>
            <span className="font-semibold ml-2">{formatDateTime(timerStopTime)}</span>
          </div>
        </div>
      </div>

      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold mb-2">{localeStrings.leftMembers}</h3>
        {leftMembers.length === 0 ? (
          <p>{localeStrings.noOneLeft}</p>
        ) : (
          <ul className="list-disc pl-5">
            {leftMembers.map((member) => {
              const exitTimes = member.exitTimes ?? []
              const lastExit = Math.max(...exitTimes)
              return (
                <li key={member.id}>
                  {member.name} <span className="text-sm text-slate-500">({formatDateTime(lastExit)})</span>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold mb-2">{localeStrings.eventReport}</h3>
        {sortedEvents.length === 0 ? (
          <p>{localeStrings.noEvents}</p>
        ) : (
          <div className="space-y-2 text-sm">
            {sortedEvents.map((event) => (
              <div key={event.id} className="rounded-md bg-slate-50 p-3 border border-slate-200">
                <div className="font-medium">{getEventText(event)}</div>
                <div className="text-slate-500 text-xs">{formatDateTime(event.timestamp)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <section className="grid gap-3 md:grid-cols-2">
        {agendaResults.map((agenda) => (
          <div key={agenda.id} className="p-4 rounded-lg border border-slate-200 bg-white shadow-sm">
            <h4 className="font-semibold mb-2">{agenda.title}</h4>
            <div className="space-y-2 text-sm">
              <div className="text-emerald-700">
                <strong>{localeStrings.yes} ({agenda.voters.yes.length}):</strong> {agenda.voters.yes.length > 0 ? agenda.voters.yes.join(', ') : 'None'}
              </div>
              <div className="text-rose-700">
                <strong>{localeStrings.no} ({agenda.voters.no.length}):</strong> {agenda.voters.no.length > 0 ? agenda.voters.no.join(', ') : 'None'}
              </div>
              <div className="text-slate-700">
                <strong>{localeStrings.abstain} ({agenda.voters.abstain.length}):</strong> {agenda.voters.abstain.length > 0 ? agenda.voters.abstain.join(', ') : 'None'}
              </div>
              <div className="border-t border-slate-200 pt-2 text-slate-600">
                <strong>الأعضاء المنسحبين قبل التصويت ({agenda.departedVoters.length}):</strong>{' '}
                {agenda.departedVoters.length > 0 ? agenda.departedVoters.join(', ') : 'لا أحد'}
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}

export default SummaryPage
