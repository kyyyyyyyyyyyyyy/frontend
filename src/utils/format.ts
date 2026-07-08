export const formatCurrency = (value: number | string | undefined | null) => {
  const num = Number(value || 0)
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(num)
}
