import React, { useState } from 'react'
import { formatDateTime, quorumInfo } from '../lib/session'

const AttendancePage = ({
  members,
  quorum,
  guests = [],
  onRecordQuorum,
  onMarkPresent,
  onMarkAbsent,
  onMarkLeft,
  onTakeWord,
  onAddGuest,
  onRemoveGuest,
  onGuestPresent,
  onGuestLeft,
  onGuestTakeWord,
  localeStrings,
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [guestForm, setGuestForm] = useState({ name: '', kind: 'external', institution: '', role: '' })

  const submitGuest = () => {
    if (!guestForm.name.trim()) {
      alert(localeStrings.guestMissingName)
      return
    }
    onAddGuest(guestForm)
    setGuestForm({ name: '', kind: 'external', institution: '', role: '' })
  }

  if (members.length === 0) {
    return <p className="text-center py-4">{localeStrings.noMembers}</p>
  }

  const filteredMembers = members.filter((member) =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const presentNow = members.filter((member) => member.present).length
  const live = quorumInfo(presentNow, members.length)
  const locked = quorum ? quorumInfo(quorum.count, quorum.total) : null

  return (
    <div className="space-y-4">
      <div className={`p-4 rounded-xl shadow-sm ${locked ? (locked.met ? 'quorum-ok' : 'quorum-check') : 'bg-white border border-slate-200'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-semibold">{localeStrings.quorumTitle}</div>
          <span className={`badge ${(locked ?? live).met ? 'badge-ok' : 'badge-tie'}`}>
            {(locked ?? live).met ? localeStrings.quorumAboveHalf : `${localeStrings.quorumBelowHalf} — ${localeStrings.manualCheck}`}
          </span>
        </div>
        <div className="mt-2 text-sm">
          {locked ? (
            <div>
              {localeStrings.quorumLocked}: <strong>{locked.present}</strong> / {locked.total} —{' '}
              {localeStrings.quorumRequired}: <strong>{locked.required}</strong>{' '}
              <span className="hint">({formatDateTime(quorum.at)})</span>
            </div>
          ) : (
            <div>
              {localeStrings.quorumPresent}: <strong>{live.present}</strong> / {live.total} —{' '}
              {localeStrings.quorumRequired}: <strong>{live.required}</strong>
            </div>
          )}
        </div>
        <p className="hint mt-2">{localeStrings.quorumNote}</p>
        <p className="hint mt-1">{localeStrings.quorumSessionsNote}</p>
        <button onClick={onRecordQuorum} className="btn btn-primary mt-3">
          {localeStrings.quorumLock}
        </button>
      </div>

      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <h3 className="font-semibold">{localeStrings.guestsTitle}</h3>
          <span className="badge badge-none">{localeStrings.withoutVote}</span>
        </div>
        <div className="mb-3" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select
            value={guestForm.kind}
            onChange={(e) => setGuestForm({ ...guestForm, kind: e.target.value })}
            className="select"
          >
            <option value="external">{localeStrings.kindExternal}</option>
            <option value="employee">{localeStrings.kindEmployee}</option>
          </select>
          <input
            value={guestForm.name}
            onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })}
            placeholder={localeStrings.guestName}
            className="input"
          />
          <input
            value={guestForm.institution}
            onChange={(e) => setGuestForm({ ...guestForm, institution: e.target.value })}
            placeholder={localeStrings.guestInstitution}
            className="input"
          />
          <input
            value={guestForm.role}
            onChange={(e) => setGuestForm({ ...guestForm, role: e.target.value })}
            placeholder={localeStrings.guestRole}
            className="input"
          />
        </div>
        <button onClick={submitGuest} className="btn btn-primary w-full sm:w-auto mt-2">
          {localeStrings.addGuest}
        </button>

        {guests.length === 0 ? (
          <p className="hint mt-3">{localeStrings.noGuests}</p>
        ) : (
          <div className="space-y-2 mt-3">
            {guests.map((guest) => (
              <div key={guest.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold">{guest.name}</div>
                  <span className={`badge ${guest.kind === 'employee' ? 'badge-none' : 'badge-tie'}`}>
                    {guest.kind === 'employee' ? localeStrings.kindEmployee : localeStrings.kindExternal}
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  {[guest.institution, guest.role].filter(Boolean).join(' — ') || localeStrings.withoutVote}
                </div>
                <div className="text-xs mt-1">
                  <span className={guest.present ? 'text-emerald-600' : 'text-rose-600'}>
                    {guest.present ? localeStrings.present : localeStrings.absent}
                  </span>
                  {(guest.checkInTimes ?? []).length > 0 && (
                    <span className="text-slate-500"> · {formatDateTime(guest.checkInTimes[0])}</span>
                  )}
                </div>
                {(guest.wordTakes ?? []).length > 0 && (
                  <div className="text-xs mt-1 text-amber-700">
                    <div className="font-semibold">
                      {localeStrings.guestWordCount}: {guest.wordTakes.length}
                    </div>
                    <div className="space-y-0.5">
                      {guest.wordTakes.map((time, idx) => (
                        <div key={`word-${idx}`} className="text-slate-600">
                          {localeStrings.tookWord}: {formatDateTime(time)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <button onClick={() => onGuestPresent(guest.id)} className="py-2 btn btn-success shadow-sm">
                    {localeStrings.present}
                  </button>
                  <button
                    onClick={() => onGuestTakeWord(guest.id)}
                    disabled={!guest.present}
                    className="py-2 btn btn-warning shadow-sm"
                  >
                    {localeStrings.tookWord}
                  </button>
                  <button onClick={() => onGuestLeft(guest.id)} className="py-2 btn btn-secondary shadow-sm">
                    {localeStrings.leftRoom}
                  </button>
                  <button onClick={() => onRemoveGuest(guest.id)} className="py-2 btn btn-danger shadow-sm">
                    {localeStrings.removeGuest}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-md">
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <input
            type="text"
            placeholder="البحث بالاسم..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent"
          />
          <button
            onClick={() => members.forEach((m) => onMarkPresent(m.id))}
            className="w-full sm:w-auto py-2 px-4 btn btn-success font-semibold"
          >
            اختر الكل كحاضرين
          </button>
        </div>
        {searchTerm && (
          <div className="mt-2 text-sm text-slate-600">
            تم العثور على {filteredMembers.length} عضو من أصل {members.length}
          </div>
        )}
      </div>

      <div className="space-y-2">
        {filteredMembers.map((member) => (
          <div key={member.id} className="grid grid-cols-1 md:grid-cols-5 gap-3 p-4 bg-white rounded-xl border border-slate-200 shadow-md">
            <div className="md:col-span-2">
              <div className="font-semibold text-lg">{member.name}</div>
              <div className="text-sm mt-1">
                <span className={member.present ? 'text-emerald-600' : 'text-rose-600'}>
                  {localeStrings.status}: {member.present ? localeStrings.present : localeStrings.absent}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-2">
                <div className="mb-1 font-semibold">السجل:</div>
                {(member.checkInTimes ?? []).length === 0 && (member.exitTimes ?? []).length === 0 ? (
                  <span>لا توجد حركة بعد</span>
                ) : (
                  <div className="space-y-0.5">
                    {(member.checkInTimes ?? []).map((time, idx) => (
                      <div key={`in-${idx}`}>✓ حضور: {formatDateTime(time)}</div>
                    ))}
                    {(member.exitTimes ?? []).map((time, idx) => (
                      <div key={`out-${idx}`}>✕ مغادرة: {formatDateTime(time)}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="md:col-span-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center md:justify-end">
              <button onClick={() => onMarkPresent(member.id)} className="px-3 py-2 btn btn-success shadow-sm">
                {localeStrings.present}
              </button>
              <button onClick={() => onMarkAbsent(member.id)} className="px-3 py-2 btn btn-secondary shadow-sm">
                {localeStrings.absent}
              </button>
              <button onClick={() => onTakeWord(member.id)} className="px-3 py-2 btn btn-warning shadow-sm">
                {localeStrings.tookWord}
              </button>
              <button onClick={() => onMarkLeft(member.id)} className="px-3 py-2 btn btn-danger shadow-sm">
                {localeStrings.leftRoom}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AttendancePage
