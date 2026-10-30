export function canAttachInvitation(ownerId: string | null, userId: string, storedHash: string, suppliedHash: string) {
  return storedHash === suppliedHash && (ownerId === null || ownerId === userId);
}