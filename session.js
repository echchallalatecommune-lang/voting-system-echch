// Shared helpers for session data: formatting, quorum, vote results.

export const formatDateTime = (timestamp) => {
  if (!timestamp) return '--:--:--'
  const date = new Date(timestamp)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

export const formatDate = (timestamp) => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleDateString('ar-MA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export const formatDuration = (seconds) => {
  const total = Math.max(0, Math.floor(seconds || 0))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const secs = total % 60
  const pad = (value) => String(value).padStart(2, '0')
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${pad(minutes)}:${pad(secs)}`
}

// Article 42: deliberations are valid only with more than half of the members
// exercising their functions present at the opening of the session.
export const quorumInfo = (presentCount, totalCount) => {
  const required = Math.floor(totalCount / 2) + 1
  return { present: presentCount, total: totalCount, required, met: presentCount >= required }
}

// Article 43: decisions by absolute majority of the votes cast (yes + no;
// abstentions are not counted in this calculation). A tie goes to the side
// the president voted with.
export const computeAgendaResults = (members, agendas) =>
  agendas.map((agenda) => {
    const voters = { yes: [], no: [], abstain: [] }
    const changed = []
    const departedVoters = []

    const voteStartTimes = members
      .map((member) => member.voteTimes?.[agenda.id])
      .filter((timestamp) => Number.isFinite(timestamp))
    const votingStartedAt = voteStartTimes.length > 0 ? Math.min(...voteStartTimes) : null

    members.forEach((member) => {
      const vote = member.votes?.[agenda.id]
      if (vote && voters[vote]) voters[vote].push(member.name)

      const history = member.voteHistory?.[agenda.id] ?? []
      if (history.length > 0 && vote) {
        const previous = history[history.length - 1]
        changed.push({
          name: member.name,
          from: previous.value,
          to: vote,
          at: member.voteTimes?.[agenda.id] ?? null,
        })
      }

      if (votingStartedAt === null) return
      const priorCheckIns = (member.checkInTimes ?? []).filter((timestamp) => timestamp < votingStartedAt)
      const priorExits = (member.exitTimes ?? []).filter((timestamp) => timestamp < votingStartedAt)
      const lastCheckIn = priorCheckIns.length > 0 ? Math.max(...priorCheckIns) : 0
      const lastExit = priorExits.length > 0 ? Math.max(...priorExits) : 0
      if (lastExit > lastCheckIn) departedVoters.push(member.name)
    })

    // Art. 43: five categories need an absolute majority of the members in
    // office on the first vote, and a votes-cast majority at a second meeting.
    // The app does not model either step, so those points are flagged for a
    // manual check instead of showing a computed verdict.
    const manual = Boolean(agenda.specialMajority)
    const cast = voters.yes.length + voters.no.length
    const absoluteMajority = cast > 0 ? Math.floor(cast / 2) + 1 : 0
    let result = 'none'
    if (manual) result = 'manual'
    else if (cast > 0) {
      if (voters.yes.length >= absoluteMajority) result = 'accepted'
      else if (voters.no.length >= absoluteMajority) result = 'rejected'
      else result = 'tie'
    }

    return { ...agenda, voters, changed, departedVoters, cast, absoluteMajority, result, manual }
  })
