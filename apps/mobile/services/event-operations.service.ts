/** @deprecated — re-export from event-collaborators.service */
export {
  loadEventOperations,
  appendEventActivity,
  formatActivityTimestamp,
  finalizeEventGovernance,
  inviteEventCollaborator as addEventCollaborator,
  updateCollaboratorStatusRpc as updateCollaboratorStatus,
  resendCollaboratorInviteRpc as resendCollaboratorInvite,
  listEventActivity,
} from '@/services/event-collaborators.service';
