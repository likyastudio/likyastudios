import {Fragment, useEffect} from 'react';
import {Layout} from './layout';
import {usePath} from './router';
import {fullTitle, matchRoute} from './routes';

const ORIGIN = 'https://likya.studio';

export function App() {
  const path = usePath();
  const route = matchRoute(path);
  useEffect(() => {
    document.documentElement.lang = route.lang;
    document.title = fullTitle(route);
    document.querySelector('meta[name="description"]')?.setAttribute('content', route.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', ORIGIN + route.path);
  }, [route]);
  return (
    <Layout>
      <Fragment key={path}>{route.render()}</Fragment>
    </Layout>
  );
}
