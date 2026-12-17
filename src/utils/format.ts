const priceFormatter = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
})

const wholePriceFormatter = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('pl-PL', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatPrice(value: number) {
  return priceFormatter.format(value)
}

export function formatWholePrice(value: number) {
  return wholePriceFormatter.format(value)
}

export function formatCoursePrice(value: number) {
  return value === 0 ? 'Darmowy' : formatPrice(value)
}

export function formatDate(value: string) {
  return dateFormatter.format(new Date(value))
}

export function pluralize(count: number, one: string, few: string, many: string) {
  if (count === 1) {
    return one
  }

  const lastDigit = count % 10
  const lastTwoDigits = count % 100

  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) {
    return few
  }

  return many
}

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  if (hours === 0) {
    return `${rest} min`
  }

  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}
