'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { UserPlus, CheckCircle, XCircle, Loader } from 'lucide-react'
import Link from 'next/link'

function AcceptInviteContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState<'checking' | 'success' | 'error' | 'need_login'>('checking')
  const [message, setMessage] = useState('')
  const [projectId, setProjectId] = useState<string | null>(null)

  useEffect(() => {
    handleInvitation()
  }, [])

  const handleInvitation = async () => {
    if (!token) {
      setStatus('error')
      setMessage('Invalid invitation link')
      setLoading(false)
      return
    }

    const supabase = createClient()

    // Check if user is logged in
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      // User needs to log in or sign up
      setStatus('need_login')
      setMessage('You need to sign in or create an account to accept this invitation')
      setLoading(false)
      return
    }

    // Try to accept the invitation
    try {
      const { data, error } = await supabase.rpc('accept_invitation', {
        invitation_token: token
      })

      if (error) {
        setStatus('error')
        setMessage(error.message)
        setLoading(false)
        return
      }

      if (data && data.success) {
        setStatus('success')
        setProjectId(data.project_id)
        setMessage(`You've been added to the project as ${data.role}!`)

        // Redirect to project after 2 seconds
        setTimeout(() => {
          router.push(`/dashboard/projects/${data.project_id}`)
        }, 2000)
      } else {
        setStatus('error')
        setMessage(data?.error || 'Failed to accept invitation')
      }
    } catch (err) {
      console.error('Error accepting invitation:', err)
      setStatus('error')
      setMessage('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          {status === 'checking' && (
            <>
              <Loader className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-spin" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Processing Invitation</h1>
              <p className="text-gray-600">Please wait while we process your invitation...</p>
            </>
          )}

          {status === 'need_login' && (
            <>
              <UserPlus className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Project Invitation</h1>
              <p className="text-gray-600 mb-6">{message}</p>

              <div className="space-y-3">
                <Link
                  href={`/sign-in?redirect=/accept-invite?token=${token}`}
                  className="block w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  Sign In
                </Link>
                <Link
                  href={`/sign-up?redirect=/accept-invite?token=${token}`}
                  className="block w-full px-6 py-3 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition font-medium"
                >
                  Create Account
                </Link>
              </div>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Invitation Accepted!</h1>
              <p className="text-gray-600 mb-6">{message}</p>
              <p className="text-sm text-gray-500">Redirecting to project...</p>
            </>
          )}

          {status === 'error' && (
            <>
              <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Invitation Error</h1>
              <p className="text-gray-600 mb-6">{message}</p>
              <Link
                href="/dashboard/projects"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                Go to Dashboard
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <Loader className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-spin" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Loading</h1>
            <p className="text-gray-600">Please wait...</p>
          </div>
        </div>
      </div>
    }>
      <AcceptInviteContent />
    </Suspense>
  )
}
