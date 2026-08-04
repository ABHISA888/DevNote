const PENDING_INVITE_KEY = 'devnote.pendingInviteToken';
const TOKEN_PATTERN = /^[a-f0-9]{32}$/i;

export const getInvitePath = (token) =>
  TOKEN_PATTERN.test(token || '') ? `/workspace/invite/${token}` : null;

export const rememberInvite = (token) => {
  if (TOKEN_PATTERN.test(token || '')) {
    sessionStorage.setItem(PENDING_INVITE_KEY, token);
  }
};

export const clearRememberedInvite = () => sessionStorage.removeItem(PENDING_INVITE_KEY);

// Authentication redirects must remain in this SPA.  The pending token is kept in
// session storage so it survives OAuth redirects without exposing it to an external URL.
export const getPostAuthRedirect = (search = window.location.search) => {
  const redirect = new URLSearchParams(search).get('redirect');
  if (redirect && /^\/workspace\/invite\/[a-f0-9]{32}$/i.test(redirect)) {
    return redirect;
  }

  return getInvitePath(sessionStorage.getItem(PENDING_INVITE_KEY)) || '/dashboard';
};
