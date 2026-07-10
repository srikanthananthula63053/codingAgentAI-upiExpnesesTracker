import { apiClient } from './api-client'

export type ExpenseItem = {
  id: string
  merchant: string
  amount: string
  expenseDate: string
  paymentMethod: string
  category: {
    id: string
    name: string
  }
}

type RawExpenseItem = {
  id: unknown
  merchant: unknown
  amount: unknown
  expenseDate: unknown
  paymentMethod: unknown
  category?: {
    id?: unknown
    name?: unknown
  }
}

function toStringValue(value: unknown, fallback = '') {
  if (typeof value === 'string') {
    return value
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value)
  }

  return fallback
}

function normalizeAmount(value: unknown) {
  const primitiveValue = toStringValue(value)
  if (primitiveValue) {
    return primitiveValue
  }

  if (value && typeof value === 'object' && typeof (value as { toString?: () => string }).toString === 'function') {
    const stringValue = (value as { toString: () => string }).toString()
    if (stringValue && stringValue !== '[object Object]') {
      return stringValue
    }
  }

  return '0.00'
}

function normalizeExpense(expense: RawExpenseItem): ExpenseItem {
  return {
    id: toStringValue(expense.id),
    merchant: toStringValue(expense.merchant),
    amount: normalizeAmount(expense.amount),
    expenseDate: toStringValue(expense.expenseDate),
    paymentMethod: toStringValue(expense.paymentMethod),
    category: {
      id: toStringValue(expense.category?.id),
      name: toStringValue(expense.category?.name, 'Uncategorized'),
    },
  }
}

export type CreateExpenseInput = {
  merchant: string
  amount: number
  expenseDate: string
  paymentMethod: 'UPI' | 'CARD' | 'CASH' | 'BANK_TRANSFER' | 'OTHER'
  categoryName: string
  upiRef?: string
  notes?: string
}

export async function getExpenses() {
  const { data } = await apiClient.get<{ success: boolean; data: RawExpenseItem[] }>('/expenses')
  return data.data.map((expense) => normalizeExpense(expense))
}

export async function createExpense(payload: CreateExpenseInput) {
  const { data } = await apiClient.post<{ success: boolean; data: RawExpenseItem }>('/expenses', payload)
  return normalizeExpense(data.data)
}

export async function deleteExpense(expenseId: string) {
  const { data } = await apiClient.delete<{ success: boolean; data: { deleted: boolean } }>(
    `/expenses/${expenseId}`,
  )
  return data.data
}
