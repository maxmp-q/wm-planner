import {patchState, signalStore, withMethods, withState} from '@ngrx/signals';

interface ToasterState{
  message: string | undefined;
  hideTimeout: ReturnType<typeof setTimeout> | undefined;
}

const initialState: ToasterState = {
  message: undefined,
  hideTimeout: undefined
}

export const ToasterState = signalStore(
  {providedIn: 'root'},
  withState<ToasterState>(
    initialState
  ),
  withMethods( state => ({
    show(msg: string, duration: number = 3000) {
      patchState(state, { message: msg });

      const timeout = setTimeout(() => {
        patchState(state, { message: undefined });
        }, duration);

      patchState(state, { hideTimeout: timeout });
    },
    showNoTimeout(msg: string){
      patchState(state, { message: msg });
    }
  }))
)
