'use client'

import { useEffect, useState } from 'react'

function capeTownTime() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Johannesburg',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date())
}

export default function StudioClock() {
  const [time, setTime] = useState(null)

  useEffect(() => {
    const sync = () => setTime(capeTownTime())
    sync()
    const id = window.setInterval(sync, 30000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <span className="studio-clock eyebrow">
      CAPE TOWN{time ? ` · ${time} SAST` : ' · SAST'}
    </span>
  )
}
