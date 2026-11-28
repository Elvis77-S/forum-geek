export function countUnreadNotifications(notifications) {
  return Object.values(notifications || {}).filter((n) => !n.read).length
}
