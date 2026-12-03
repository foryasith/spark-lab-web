import { useEffect, useState } from 'react'
import { ENABLE_CHRISTMAS_THEME, colomboDate, seasonalCalendarUrl, selectSeasonalTheme } from '../config/seasonalThemes.js'
import { fetchGoogleSheetRows } from '../services/googleSheets.js'

export default function useSeasonalTheme() {
  const [rows, setRows] = useState([])
  const [date, setDate] = useState(colomboDate)

  useEffect(() => {
    if (!ENABLE_CHRISTMAS_THEME) return
    const controller = new AbortController()
    fetchGoogleSheetRows({ url: seasonalCalendarUrl, signal: controller.signal })
      .then((result) => { if (!controller.signal.aborted) setRows(result) })
      .catch(() => {})
    const updateDate = () => setDate(colomboDate())
    const timer = window.setInterval(updateDate, 30_000)
    window.addEventListener('focus', updateDate)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      window.removeEventListener('focus', updateDate)
    }
  }, [])

  return selectSeasonalTheme(rows, date)
}
