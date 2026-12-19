export const USER_ROLES = process.env.USER_ROLES
  ? process.env.USER_ROLES.split(', ')
  : ['admin', 'user'];

// Why an account can't be deleted yet (account page and deleteMyAccount)
export function openOrdersMessage(count: number) {
  return count === 1
    ? 'You have 1 order still in progress. You can delete your account once it is delivered.'
    : `You have ${count} orders still in progress. You can delete your account once they are delivered.`;
}
