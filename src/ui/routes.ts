export type ChildTab = 'routines' | 'album' | 'boutique';
export type ParentTab = 'jour' | 'semaine' | 'routines' | 'enfants' | 'recompenses' | 'reglages';

export type Route =
  | { name: 'accueil' }
  | { name: 'bienvenue' }
  | { name: 'enfant'; childId: string; tab: ChildTab }
  | { name: 'routine'; childId: string; routineId: string }
  | { name: 'verrou' }
  | { name: 'parent'; tab: ParentTab }
  | { name: 'edition-routine'; routineId: string | null; template?: string }
  | { name: 'edition-enfant'; childId: string | null };

export function isParentRoute(r: Route): boolean {
  return r.name === 'parent' || r.name === 'edition-routine' || r.name === 'edition-enfant';
}
