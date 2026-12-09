export const getClientFullName = (client) =>
  [client.firstName, client.lastName].filter(Boolean).join(" ");
