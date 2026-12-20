import { Middleware } from 'redux';

import { RootState } from '../store';

export const loggerMiddleware: Middleware<{}, RootState> =
  (store) => (next) => (action) => {
    if (
      typeof action !== 'object' ||
      action === null ||
      !('type' in action) ||
      typeof action.type !== 'string'
    ) {
      return next(action);
    }

    console.log('type: ', action.type);
    console.log(
      'payload: ',
      'payload' in action && action.payload !== undefined
        ? action.payload
        : 'No payload',
    );
    console.log('current state: ', store.getState());

    const result = next(action);

    console.log('next state: ', store.getState());
    return result;
  };
