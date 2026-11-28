import type { App, Screen } from './app';
import type { Route } from './routes';
import { childEditor } from './parent/childEditor';
import { routineEditor } from './parent/routineEditor';
import { parentScreen } from './parent/shell';
import { childScreen } from './screens/child';
import { gateScreen } from './screens/gate';
import { homeScreen } from './screens/home';
import { runScreen } from './screens/run';
import { welcomeScreen } from './screens/welcome';

export function screenFor(app: App, route: Route): Screen {
  if (app.family.children.length === 0 && route.name !== 'bienvenue' && route.name !== 'verrou' && route.name !== 'parent') return welcomeScreen(app);
  switch (route.name) {
    case 'accueil': return homeScreen(app);
    case 'bienvenue': return welcomeScreen(app);
    case 'enfant': return childScreen(app, route.childId, route.tab);
    case 'routine': return runScreen(app, route.childId, route.routineId);
    case 'verrou': return gateScreen(app);
    case 'parent': return parentScreen(app, route.tab);
    case 'edition-routine': return routineEditor(app, route.routineId, route.template);
    case 'edition-enfant': return childEditor(app, route.childId);
  }
}
