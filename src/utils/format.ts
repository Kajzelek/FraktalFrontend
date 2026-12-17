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
