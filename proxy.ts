// Opencals platform wiring: configure, don't edit.
import { opencals } from './opencals.server';

export const proxy = opencals.proxy;

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
