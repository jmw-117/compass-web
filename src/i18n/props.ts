import {t,language} from './locale';
function localChild(value: unknown): unknown {
  if (typeof value === 'string') return t(value);
  return Array.isArray(value) ? value.map(localChild) : value;
}
export function present(type: unknown, props: unknown) {
  if (language() === 'en-GB' || typeof type !== 'string' || typeof props !== 'object' || !props) return props;
  const copy = {...props} as Record<string, unknown>;
  if (copy.translate === 'no') return props;
  for (const attr of ['aria-label','aria-description','aria-valuetext','alt','title','placeholder']) {
    if (typeof copy[attr] === 'string') copy[attr] = t(copy[attr]);
  }
  if (type === 'option' && copy.value === undefined && typeof copy.children === 'string') copy.value = copy.children;
  if (type !== 'textarea' && type !== 'code' && 'children' in copy) copy.children = localChild(copy.children);
  return copy;
}
