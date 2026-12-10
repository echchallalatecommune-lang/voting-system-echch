import React, { useState, useEffect } from 'react'
import { formatDateTime, formatDuration } from '../lib/session'

const formatCurrentTime = () => {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

const TimerControls = ({ timerSeconds, timerStartTime, timerStopTime, timerRunning, onStart, onStop, localeStrings }) => {
  const [currentTime, setCurrentTime] = useState(formatCurrentTime())

  useEffect(() => {
    const timerId = setInterval(() => {
      setCurrentTime(formatCurrentTime())
    }, 1000)
    return () => clearInterval(timerId)
  }, [])

  return (
    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 items-center mt-3 mb-4">
      <div className="col-span-3 py-3 px-4 rounded-md border border-slate-300 bg-white text-center">
        <div className="text-sm text-slate-600 mb-1">الوقت الحالي: {currentTime}</div>
        <div className="text-sm text-slate-600 mb-1">وقت البدء: {formatDateTime(timerStartTime)}</div>
        <div className="text-sm text-slate-600 mb-1">وقت التوقف: {formatDateTime(timerStopTime)}</div>
        <div className="text-lg font-bold">{formatDuration(timerSeconds)}</div>
      </div>
      <button onClick={onStart} disabled={timerRunning} className="col-span-1 py-2 rounded-md btn btn-success">
        {localeStrings.start}
      </button>
      <button onClick={onStop} disabled={!timerRunning} className="col-span-1 py-2 rounded-md btn btn-secondary">
        {localeStrings.stop}
      </button>
    </div>
  )
}

export default TimerControls
