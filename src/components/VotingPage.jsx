import React, { useState } from 'react'
import { computeAgendaResults, formatDateTime } from '../lib/session'

const voteOptions = [
  { key: 'yes', label: '👍 نعم' },
  { key: 'no', label: '👎 لا' },
  { key: 'abstain', label: '⚪ امتناع' },
]

const resultBadge = (result, localeStrings) => {
  if (result === 'accepted') return <span className="badge badge-ok">{localeStrings.accepted}</span>
  if (result === 'rejected') return <span className="badge badge-no">{localeStrings.rejected}</span>
  if (result === 'tie') return <span className="badge badge-tie">{localeStrings.tie}</span>
  if (result === 'manual') return <span className="badge badge-none">{localeStrings.resultManual}</span>
  return <span className="badge badge-none">{localeStrings.noVotesYet}</span>
}

const VotingPage = ({ members, agendas, onAddAgenda, onToggleSpecialMajority, onVote, localeStrings }) => {
  const [newAgenda, setNewAgenda] = useState('')
  const [selectedMembers, setSelectedMembers] = useState(new Set())
  const [selectedVote, setSelectedVote] = useState(null)

  const handleAdd = () => {
    if (!newAgenda.trim()) return
    onAddAgenda(newAgenda.trim())
    setNewAgenda('')
  }

  const toggleMember = (memberId) => {
    const next = new Set(selectedMembers)
    if (next.has(memberId)) next.delete(memberId)
    else next.add(memberId)
    setSelectedMembers(next)
  }

  const presentMembers = members.filter((m) => m.present)

  const toggleSelectAll = () => {
    const presentIds = presentMembers.map((m) => m.id)
    if (selectedMembers.size === presentIds.length) setSelectedMembers(new Set())
    else setSelectedMembers(new Set(presentIds))
  }

  const applyVote = (agendaId) => {
    if (!selectedVote) {
      alert('اختر خيار تصويت أولاً')
      return
    }
    onVote([...selectedMembers], agendaId, selectedVote)
    setSelectedMembers(new Set())
    setSelectedVote(null)
    alert('تم تطبيق التصويت على جميع المختارين')
  }

  const results = computeAgendaResults(members, agendas)

  return (
    <div className="space-y-4">
      <div className="flex gap-2 items-center">
        <input
          value={newAgenda}
          onChange={(e) => setNewAgenda(e.target.value)}
          placeholder={localeStrings.addAgendaPlaceholder}
          className="flex-1 input"
        />
        <button onClick={handleAdd} className="btn btn-primary">
          {localeStrings.addAgenda}
        </button>
      </div>

      {agendas.length === 0 ? (
        <p className="text-center text-slate-600">{localeStrings.noAgenda}</p>
      ) : (
        results.map((agenda) => (
          <div key={agenda.id} className="p-3 bg-white rounded-lg border border-slate-200 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-semibold text-base">{agenda.title}</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">{localeStrings.result}:</span>
                {resultBadge(agenda.result, localeStrings)}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs mb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(agenda.specialMajority)}
                onChange={() => onToggleSpecialMajority(agenda.id)}
                className="w-4 h-4 cursor-pointer"
              />
              <span>{localeStrings.specialMajorityLabel}</span>
            </label>
            {agenda.specialMajority && <p className="hint mb-2">{localeStrings.specialMajorityNote}</p>}

            <div className="mb-3 p-2 bg-blue-50 rounded border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="checkbox"
                  id={`selectall-${agenda.id}`}
                  checked={selectedMembers.size > 0 && selectedMembers.size === presentMembers.length}
                  onChange={toggleSelectAll}
                  className="w-5 h-5 cursor-pointer"
                />
                <label htmlFor={`selectall-${agenda.id}`} className="text-sm font-semibold cursor-pointer">
                  اختر الكل ({selectedMembers.size}/{presentMembers.length})
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                {presentMembers.map((member) => {
                  const existing = member.votes?.[agenda.id]
                  return (
                    <label
                      key={member.id}
                      className="flex items-center gap-1 cursor-pointer text-xs py-2 px-1 bg-white rounded border"
                    >
                      <input
                        type="checkbox"
                        checked={selectedMembers.has(member.id)}
                        onChange={() => toggleMember(member.id)}
                        className="w-4 h-4 cursor-pointer"
                      />
                      <span className="truncate">{member.name}</span>
                      {existing && (
                        <span className="text-slate-500">
                          {existing === 'yes' ? '✓' : existing === 'no' ? '✕' : '⚪'}
                        </span>
                      )}
                    </label>
                  )
                })}
              </div>

              {selectedMembers.size > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-semibold mb-1">اختر خيار التصويت:</div>
                  <div className="grid grid-cols-3 gap-2">
                    {voteOptions.map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => setSelectedVote(opt.key)}
                        className={`py-2 px-1 rounded text-xs font-semibold border ${
                          selectedVote === opt.key
                            ? 'btn btn-primary'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => applyVote(agenda.id)} className="w-full py-2 btn btn-success text-sm font-semibold">
                    تطبيق التصويت
                  </button>
                </div>
              )}
            </div>

            <div className="mt-2 p-2 bg-slate-50 rounded text-xs">
              <div className="font-semibold mb-1">{localeStrings.result}:</div>
              <div>
                {localeStrings.yes}: {agenda.voters.yes.length}
              </div>
              <div>
                {localeStrings.no}: {agenda.voters.no.length}
              </div>
              <div>
                {localeStrings.abstain}: {agenda.voters.abstain.length}
              </div>
              <div className="mt-1 text-slate-600">
                {localeStrings.votesCast}: {agenda.cast} — {localeStrings.absoluteMajority}: {agenda.absoluteMajority}
              </div>
              {agenda.changed.length > 0 && (
                <div className="mt-2 text-amber-700">
                  {localeStrings.voteChanges}:{' '}
                  {agenda.changed
                    .map((item) => {
                      const label = (value) =>
                        value === 'yes' ? localeStrings.yes : value === 'no' ? localeStrings.no : localeStrings.abstain
                      return `${item.name} (${label(item.from)} → ${label(item.to)}${item.at ? ' ' + formatDateTime(item.at) : ''})`
                    })
                    .join('، ')}
                </div>
              )}
            </div>
          </div>
        ))
      )}

      {agendas.length > 0 && <p className="hint">{localeStrings.votingRule}</p>}
    </div>
  )
}

export default VotingPage
