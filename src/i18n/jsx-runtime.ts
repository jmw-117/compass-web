import * as react from 'react/jsx-runtime';
import {present} from './props';
export {Fragment, type JSX} from 'react/jsx-runtime';
export const jsx: typeof react.jsx = (type, props, key) => react.jsx(type, present(type, props), key);
export const jsxs: typeof react.jsxs = (type, props, key) => react.jsxs(type, present(type, props), key);
