// Opencals platform wiring: configure, don't edit.
import { eraseStoreData } from '../../../lib/webhooks/erase-store-data';
import { opencals } from '../../../opencals.server';

// The app's compliance URL: Opencals sends shop/redact and customers/redact here.
export const POST = opencals.compliance(eraseStoreData(opencals.tokens));
