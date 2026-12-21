// Opencals platform wiring: configure, don't edit.
import { withOpencals } from '@opencals/app-bridge-next/config';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

export default withNextIntl(withOpencals({}));
