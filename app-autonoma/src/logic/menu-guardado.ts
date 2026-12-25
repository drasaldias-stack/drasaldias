import { esCompatible, ORDEN_ROLES, type Menu } from './menu';
import type { Componente, PreferenciasCocina } from './tipos';

/**
 * Si todas las recetas de un menú guardado respetan las preferencias. Un menú guardado puede dejar de cumplirlas sin que
 * la persona cambie nada: basta con que se corrija lo que declara una receta (`contiene`).
 */
export function menuCompatible(menu: Menu, prefs: PreferenciasCocina, catalogo: Componente[]): boolean {
  return ORDEN_ROLES.every((r) => {
    const o = menu.porRol[r];
    return [...o.elecciones, ...o.dias].every((e) => {
      const c = catalogo.find((x) => x.id === e.id);
      return c !== undefined && esCompatible(c, prefs);
    });
  });
}
