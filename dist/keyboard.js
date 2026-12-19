// Let native controls own their activation keys. Gameplay letter mappings
// still work when a player last clicked a button using touch or a mouse.
export function ignoreGameShortcut(event) {
 if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return true;
 const target = event.target;
 if (target?.isContentEditable || target?.closest?.('input, select, textarea')) return true;
 return (event.key === 'Enter' || event.code === 'Space') &&
   !!target?.closest?.('button, a[href], summary, [role="button"], [role="link"]');
}
