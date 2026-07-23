// Standalone dev harness — embedded in the host, mounting goes through expose.tsx.
import { mount } from './expose';

mount(document.getElementById('root')!);
