'use client'

import { useState } from 'react'
import { UserPlus, Trash2, Edit2, X, Mail, Crown, Shield, Edit, Eye, Copy, Check } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

interface ProjectMember {
  id: string
  user_id: string
  role: 'owner' | 'admin' | 'editor' | 'viewer'
  created_at: string
  user_email?: string
  user_name?: string
}

interface TeamManagementListProps {
  initialMembers: ProjectMember[]
  projectId: string
  currentUserId: string
  currentUserRole: string
  onUpdate: (members: ProjectMember[]) => void
}

export default function TeamManagementList({
  initialMembers,
  projectId,
  currentUserId,
  currentUserRole,
  onUpdate,
}: TeamManagementListProps) {
  const [members, setMembers] = useState<ProjectMember[]>(initialMembers)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isInviteLinkModalOpen, setIsInviteLinkModalOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<ProjectMember | null>(null)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'admin' | 'editor' | 'viewer'>('viewer')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [inviteLink, setInviteLink] = useState('')
  const [copied, setCopied] = useState(false)

  const canManageTeam = currentUserRole === 'owner' || currentUserRole === 'admin'

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <Crown className="w-4 h-4 text-yellow-600" />
      case 'admin':
        return <Shield className="w-4 h-4 text-blue-600" />
      case 'editor':
        return <Edit className="w-4 h-4 text-green-600" />
      case 'viewer':
        return <Eye className="w-4 h-4 text-gray-600" />
      default:
        return null
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'admin':
        return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'editor':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'viewer':
        return 'bg-gray-100 text-gray-800 border-gray-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const handleAddMember = async () => {
    if (!email.trim()) {
      setError('Email is required')
      return
    }

    setLoading(true)
    setError('')

    try {
      const supabase = createClient()

      // Check if email is already a member
      const { data: existingMembers } = await supabase
        .from('project_members')
        .select('*, users:auth.users!inner(email)')
        .eq('project_id', projectId)

      // Note: We can't directly query auth.users, so we'll send invitation regardless
      // The backend will handle duplicates

      // Generate invitation token
      const token = btoa(Math.random().toString(36).substring(2) + Date.now().toString(36))

      // Create invitation
      const { data: invitation, error: inviteError } = await supabase
        .from('project_invitations')
        .insert({
          project_id: projectId,
          email: email.trim().toLowerCase(),
          role: role,
          invited_by: currentUserId,
          token: token,
          status: 'pending'
        })
        .select()
        .single()

      if (inviteError) {
        if (inviteError.code === '23505') {
          setError('An invitation has already been sent to this email')
        } else {
          setError('Failed to send invitation: ' + inviteError.message)
        }
        setLoading(false)
        return
      }

      // Generate invitation link
      const generatedLink = `${window.location.origin}/accept-invite?token=${token}`
      setInviteLink(generatedLink)

      // Close add modal and show invitation link modal
      setIsAddModalOpen(false)
      setIsInviteLinkModalOpen(true)
      setEmail('')
      setRole('viewer')
    } catch (err) {
      console.error('Error sending invitation:', err)
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRole = async () => {
    if (!selectedMember) return

    setLoading(true)
    setError('')

    try {
      const supabase = createClient()

      const { error: updateError } = await supabase
        .from('project_members')
        .update({ role })
        .eq('id', selectedMember.id)

      if (updateError) {
        setError('Failed to update role: ' + updateError.message)
        setLoading(false)
        return
      }

      // Refresh the members list
      const { data: updatedMembers } = await supabase
        .from('project_members')
        .select('*')
        .eq('project_id', projectId)

      if (updatedMembers) {
        setMembers(updatedMembers)
        onUpdate(updatedMembers)
      }

      setIsEditModalOpen(false)
      setSelectedMember(null)
    } catch (err) {
      console.error('Error updating role:', err)
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveMember = async (memberId: string, memberRole: string) => {
    if (memberRole === 'owner') {
      alert('Cannot remove project owner')
      return
    }

    if (!confirm('Are you sure you want to remove this member?')) return

    try {
      const supabase = createClient()

      const { error } = await supabase
        .from('project_members')
        .delete()
        .eq('id', memberId)

      if (error) {
        alert('Failed to remove member: ' + error.message)
        return
      }

      const updatedMembers = members.filter(m => m.id !== memberId)
      setMembers(updatedMembers)
      onUpdate(updatedMembers)
    } catch (err) {
      console.error('Error removing member:', err)
      alert('An unexpected error occurred')
    }
  }

  const openEditModal = (member: ProjectMember) => {
    setSelectedMember(member)
    setRole(member.role === 'owner' ? 'admin' : member.role)
    setError('')
    setIsEditModalOpen(true)
  }

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  // Check if team management is available (table exists)
  const isTeamManagementAvailable = initialMembers !== null && initialMembers !== undefined

  if (!isTeamManagementAvailable) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">Database Migration Required</h3>
        <p className="text-blue-800 mb-4">
          To enable team management, you need to apply the database migration for the project_members table.
        </p>
        <div className="bg-white border border-blue-300 rounded p-4 text-sm font-mono text-gray-800">
          <p className="mb-2">Run this SQL migration in your Supabase dashboard:</p>
          <code className="text-xs">supabase/migrations/00003_add_project_members.sql</code>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-gray-600">
          {members.length} {members.length === 1 ? 'member' : 'members'}
        </div>
        {canManageTeam && (
          <button
            onClick={() => {
              setEmail('')
              setRole('viewer')
              setError('')
              setIsAddModalOpen(true)
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <UserPlus className="w-4 h-4" />
            Invite Member
          </button>
        )}
      </div>

      <div className="space-y-3">
        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Mail className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="font-medium text-gray-900">
                  {member.user_email || 'User'}
                  {member.user_id === currentUserId && (
                    <span className="ml-2 text-xs text-gray-500">(You)</span>
                  )}
                </div>
                <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-medium ${getRoleColor(member.role)}`}>
                  {getRoleIcon(member.role)}
                  {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                </div>
              </div>
            </div>

            {canManageTeam && member.user_id !== currentUserId && (
              <div className="flex items-center gap-2">
                {member.role !== 'owner' && (
                  <>
                    <button
                      onClick={() => openEditModal(member)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Change Role"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRemoveMember(member.id, member.role)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Remove Member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        ))}

        {members.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No team members yet</h3>
            <p className="text-gray-600">Add team members to collaborate on this project</p>
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">Invite Team Member</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 hover:bg-gray-100 rounded transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  User Email *
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="user@example.com"
                  required
                />
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                  Role *
                </label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="viewer">Viewer - Can view only</option>
                  <option value="editor">Editor - Can edit test cases and runs</option>
                  <option value="admin">Admin - Full access except delete project</option>
                </select>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                <strong>Note:</strong> An invitation link will be generated. If the user doesn't have an account, they can create one when accepting the invitation.
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleAddMember}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Invitation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {isEditModalOpen && selectedMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">Change Member Role</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 hover:bg-gray-100 rounded transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Member
                </label>
                <div className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900">
                  {selectedMember.user_email || 'User'}
                </div>
              </div>

              <div>
                <label htmlFor="edit-role" className="block text-sm font-medium text-gray-700 mb-2">
                  New Role *
                </label>
                <select
                  id="edit-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="viewer">Viewer - Can view only</option>
                  <option value="editor">Editor - Can edit test cases and runs</option>
                  <option value="admin">Admin - Full access except delete project</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateRole}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Role'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invitation Link Modal */}
      {isInviteLinkModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">Invitation Created!</h3>
              <button
                onClick={() => {
                  setIsInviteLinkModalOpen(false)
                  setCopied(false)
                }}
                className="p-1 hover:bg-gray-100 rounded transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800 font-medium mb-2">
                  ⚠️ No Email Was Sent
                </p>
                <p className="text-sm text-yellow-700">
                  You need to manually copy and share this link with the user via email, chat, or any other method.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Invitation Link (expires in 7 days)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inviteLink}
                    readOnly
                    className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-mono"
                    onClick={(e) => e.currentTarget.select()}
                  />
                  <button
                    onClick={copyInviteLink}
                    className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                      copied
                        ? 'bg-green-600 text-white'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-blue-900 mb-2">How to use:</h4>
                <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                  <li>Click "Copy" to copy the invitation link</li>
                  <li>Send it to the user via email, Slack, or any messaging app</li>
                  <li>If they don't have an account, they can create one when accepting</li>
                  <li>They'll be automatically added to the project after signing in</li>
                </ol>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => {
                  setIsInviteLinkModalOpen(false)
                  setCopied(false)
                }}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
