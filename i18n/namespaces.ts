/**
 * The message files of each language (`messages/<locale>/<namespace>.json`), all loaded for every request. A namespace
 * is what `useTranslations('…')` or `getTranslations('…')` names. `npm run i18n:check` fails while this list and the
 * files in `messages/en` differ.
 */
export const MESSAGE_NAMESPACES = ['app', 'extensions', 'notes', 'overview'] as const;
