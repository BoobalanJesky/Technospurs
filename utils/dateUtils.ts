export const formatDateToIST = (value: unknown, showTime = true) => {
  if (!value) return 'N/A'

  const date = new Date(String(value))

  if (isNaN(date.getTime())) return 'Invalid Date'

  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(showTime && {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  })
}
