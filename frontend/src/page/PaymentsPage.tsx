/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react'
import type { StudentProfile } from '../types'
import { getStudentProfileByUserId } from '../services/api'
import { useAuth } from '../context/useAuth'

interface PaymentRecord {
  id: string
  description: string
  amount: number
  dueDate: string
  status: 'Paid' | 'Pending' | 'Overdue'
}

const PaymentsPage = () => {
  const auth = useAuth()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [payments, setPayments] = useState<PaymentRecord[]>([])

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true)
        if (auth.currentUser) {
          const loaded = await getStudentProfileByUserId(auth.currentUser.id)
          setProfile(loaded)

          // Mock payment data - in a real app, this would come from the backend
          const mockPayments: PaymentRecord[] = [
            {
              id: '1',
              description: 'Tuition Fee - Spring 2024',
              amount: 5000,
              dueDate: '2024-01-15',
              status: 'Paid',
            },
            {
              id: '2',
              description: 'Tuition Fee - Fall 2024',
              amount: 5000,
              dueDate: '2024-09-01',
              status: 'Pending',
            },
            {
              id: '3',
              description: 'Library Fee',
              amount: 150,
              dueDate: '2024-12-31',
              status: 'Pending',
            },
          ]
          setPayments(mockPayments)
        }
      } catch (error: any) {
        console.error(error.message || 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    void loadProfile()
  }, [auth.currentUser])

  const totalDue = payments.filter((p) => p.status !== 'Paid').reduce((sum, p) => sum + p.amount, 0)
  const totalPaid = payments.filter((p) => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0)
  const overdue = payments.filter((p) => p.status === 'Overdue').reduce((sum, p) => sum + p.amount, 0)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Loading payment information...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Unable to load payment information.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Total Due</p>
          <p className="mt-3 text-3xl font-bold text-red-600">${totalDue.toLocaleString()}</p>
          <p className="mt-2 text-xs text-slate-600">Amount pending payment</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Total Paid</p>
          <p className="mt-3 text-3xl font-bold text-green-600">${totalPaid.toLocaleString()}</p>
          <p className="mt-2 text-xs text-slate-600">Amount already paid</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Overdue</p>
          <p className="mt-3 text-3xl font-bold text-orange-600">${overdue.toLocaleString()}</p>
          <p className="mt-2 text-xs text-slate-600">Past due amount</p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-950">Payment History</h2>
          <button className="rounded-2xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600">
            Make Payment
          </button>
        </div>
        <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Description</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Amount</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Due Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-950">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-3 text-sm text-slate-950">{payment.description}</td>
                    <td className="px-6 py-3 text-sm font-semibold text-slate-950">${payment.amount.toLocaleString()}</td>
                    <td className="px-6 py-3 text-sm text-slate-600">{new Date(payment.dueDate).toLocaleDateString()}</td>
                    <td className="px-6 py-3 text-sm">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          payment.status === 'Paid'
                            ? 'bg-green-100 text-green-700'
                            : payment.status === 'Pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm">
                      {payment.status !== 'Paid' && (
                        <button className="text-indigo-500 hover:text-indigo-700 font-semibold">Pay Now</button>
                      )}
                      {payment.status === 'Paid' && <span className="text-slate-500">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-950">Payment Methods</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border-2 border-slate-200 p-6">
            <p className="text-sm font-semibold text-slate-950">Credit/Debit Card</p>
            <p className="mt-2 text-sm text-slate-600">Visa, Mastercard, American Express</p>
            <button className="mt-4 rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200">
              Add Card
            </button>
          </div>
          <div className="rounded-3xl border-2 border-slate-200 p-6">
            <p className="text-sm font-semibold text-slate-950">Bank Transfer</p>
            <p className="mt-2 text-sm text-slate-600">Direct bank account transfer</p>
            <button className="mt-4 rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200">
              Add Account
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default PaymentsPage
