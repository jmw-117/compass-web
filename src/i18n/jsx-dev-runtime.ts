import * as react from 'react/jsx-dev-runtime';
import {present} from './props';
export {Fragment, type JSX} from 'react/jsx-dev-runtime';
export const jsxDEV: typeof react.jsxDEV = (type, props, ...rest) => react.jsxDEV(type, present(type, props), ...rest);
