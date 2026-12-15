// Sin número de teléfono a propósito: así WhatsApp deja elegir el contacto real desde la agenda
// del entrenador, en vez de que el sistema adivine el formato internacional del número cargado.
export function buildInviteWhatsAppUrl(studentFirstName: string, inviteUrl: string): string {
  const text = `Hola ${studentFirstName}! Te invito a activar tu cuenta para ver tu rutina y entrenamientos: ${inviteUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
