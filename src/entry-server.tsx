import {renderToString} from 'react-dom/server';
import {Theme} from '@astryxdesign/core/theme';
import {themes} from './astryx-themes';
import {App} from './App';
import {setServerPath} from './router';

export {ROUTES, NOT_FOUND, fullTitle, alternateOf} from './routes';
export {FAQ_GROUPS, FAQ_GROUPS_EN} from './content/faq';

// Used at build time only: renders one path to HTML for scripts/prerender.mjs.
export function render(path: string) {
  setServerPath(path);
  return renderToString(
    <Theme theme={themes.likya} mode="light">
      <App />
    </Theme>,
  );
}
