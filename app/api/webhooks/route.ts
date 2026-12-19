// Opencals platform wiring: configure, don't edit.
import { logAppointmentCreated } from '../../../lib/webhooks/log-appointment-created';
import { opencals } from '../../../opencals.server';

// One handler per topic your app subscribes to; the handlers live in lib/webhooks.
export const POST = opencals.webhooks({ 'appointments/created': logAppointmentCreated });
