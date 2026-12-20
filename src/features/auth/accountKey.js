// Remount account-scoped state when the viewer or their permissions change.
export default function accountKey(user) {
  return JSON.stringify([user?.id, [...(user?.roles ?? [])].sort()]);
}
