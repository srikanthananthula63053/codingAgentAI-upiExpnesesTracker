import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { createExpense, deleteExpense, getExpenses } from '../services/expenses-api'

type AddExpenseForm = {
  merchant: string
  amount: string
  expenseDate: string
  paymentMethod: 'UPI' | 'CARD' | 'CASH' | 'BANK_TRANSFER' | 'OTHER'
  categoryName: string
  upiRef: string
  notes: string
}

const initialFormState: AddExpenseForm = {
  merchant: '',
  amount: '',
  expenseDate: dayjs().format('YYYY-MM-DD'),
  paymentMethod: 'UPI',
  categoryName: '',
  upiRef: '',
  notes: '',
}

export function ExpensesPage() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<AddExpenseForm>(initialFormState)

  const { data: expenses, isLoading, isError } = useQuery({
    queryKey: ['expenses'],
    queryFn: getExpenses,
  })

  const addExpenseMutation = useMutation({
    mutationFn: createExpense,
    onSuccess: async () => {
      setForm(initialFormState)
      await queryClient.invalidateQueries({ queryKey: ['expenses'] })
    },
  })

  const deleteExpenseMutation = useMutation({
    mutationFn: deleteExpense,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['expenses'] })
    },
  })

  const isSubmitting = addExpenseMutation.isPending
  const deletingId = useMemo(() => {
    if (deleteExpenseMutation.isPending) {
      return deleteExpenseMutation.variables
    }

    return undefined
  }, [deleteExpenseMutation.isPending, deleteExpenseMutation.variables])

  const onAddExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const amount = Number(form.amount)

    if (!Number.isFinite(amount) || amount <= 0) {
      return
    }

    addExpenseMutation.mutate({
      merchant: form.merchant.trim(),
      amount,
      expenseDate: form.expenseDate,
      paymentMethod: form.paymentMethod,
      categoryName: form.categoryName.trim(),
      upiRef: form.upiRef.trim() || undefined,
      notes: form.notes.trim() || undefined,
    })
  }

  const onDeleteExpense = (expenseId: string) => {
    const confirmed = window.confirm('Delete this expense? This action cannot be undone.')
    if (!confirmed) {
      return
    }

    deleteExpenseMutation.mutate(expenseId)
  }

  return (
    <section className="panel panel-wide">
      <h2 className="panel-title">Recent Expenses</h2>
      <p className="panel-subtitle">Live data is loaded from the backend expenses API.</p>

      <form id="add-expense" className="expense-form" onSubmit={onAddExpense}>
        <label>
          Merchant
          <input
            required
            value={form.merchant}
            onChange={(event) => setForm((current) => ({ ...current, merchant: event.target.value }))}
          />
        </label>

        <label>
          Amount
          <input
            required
            min={0.01}
            step="0.01"
            type="number"
            value={form.amount}
            onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
          />
        </label>

        <label>
          Date
          <input
            required
            type="date"
            value={form.expenseDate}
            onChange={(event) =>
              setForm((current) => ({ ...current, expenseDate: event.target.value }))
            }
          />
        </label>

        <label>
          Payment Method
          <select
            value={form.paymentMethod}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                paymentMethod: event.target.value as AddExpenseForm['paymentMethod'],
              }))
            }
          >
            <option value="UPI">UPI</option>
            <option value="CARD">Card</option>
            <option value="CASH">Cash</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="OTHER">Other</option>
          </select>
        </label>

        <label>
          Category
          <input
            required
            placeholder="Food, Transport, Utilities..."
            value={form.categoryName}
            onChange={(event) =>
              setForm((current) => ({ ...current, categoryName: event.target.value }))
            }
          />
        </label>

        <label>
          UPI Ref (optional)
          <input
            value={form.upiRef}
            onChange={(event) => setForm((current) => ({ ...current, upiRef: event.target.value }))}
          />
        </label>

        <label className="expense-form-full">
          Notes (optional)
          <textarea
            value={form.notes}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
          />
        </label>

        <div className="expense-form-actions">
          <button type="submit" className="primary-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add Expense'}
          </button>
          {addExpenseMutation.isError && (
            <small className="error-text">Unable to add expense. Please check the details.</small>
          )}
        </div>
      </form>

      {isLoading && <p>Loading expenses...</p>}
      {isError && <p className="error-text">Unable to fetch expenses. Please sign in first.</p>}

      {!isLoading && !isError && (
        <table className="expense-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Merchant</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses?.map((expense) => (
              <tr key={expense.id}>
                <td>{dayjs(expense.expenseDate).format('YYYY-MM-DD')}</td>
                <td>{expense.merchant}</td>
                <td>{expense.category.name}</td>
                <td>INR {expense.amount}</td>
                <td>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => onDeleteExpense(expense.id)}
                    disabled={deletingId === expense.id}
                  >
                    {deletingId === expense.id ? 'Deleting...' : 'Delete Expense'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
