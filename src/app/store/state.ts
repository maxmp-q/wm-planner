import {patchState, signalStore, withMethods, withState} from '@ngrx/signals';
import {inject} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {RequestService} from '../services/requests/abstract-request.service';
import {AuthRequestService} from '../services/requests/auth-request.service';
import {LoginDto} from '../interfaces/interfaces';
import {ToasterState} from './toaster';

interface State{
  heading: string;
  loggedIn: boolean;
  loginReady: boolean;
}

const initialState: State = {
  heading: '',
  loggedIn: false,
  loginReady: false
}

export const AppState = signalStore(
  {providedIn: 'root'},
  withState<State>(
    initialState
  ),
  withMethods(state => {
    const requestService = inject(RequestService);
    const authRequest = inject(AuthRequestService);
    const toaster = inject(ToasterState);

    return {
      async startServer() {
        let countdown = 40;
        let intervalId: ReturnType<typeof setInterval> | undefined;

        const timeout = setTimeout(() => {
          toaster.showNoTimeout(`Server is starting. Estimated time: ${countdown}s`);

          intervalId = setInterval(() => {
            countdown--;

            toaster.showNoTimeout(`Server is starting. Estimated time: ${countdown}s`);

            if (countdown <= 0 && intervalId) {
              clearInterval(intervalId);
            }
          }, 1000);
        }, 4000);

        try {
          const start = await firstValueFrom(requestService.startRenderServer());

          clearTimeout(timeout);
          if (intervalId) clearInterval(intervalId);

          toaster.show(start.message, 3000);
          patchState(state, {loginReady: true});
        } catch (error) {
          clearTimeout(timeout);
          if (intervalId) clearInterval(intervalId);
          console.error(error);
        }
      },
      async loadHeading() {
        try{
          const heading = await firstValueFrom(requestService.getHeading());
          patchState(state, {heading: heading.title});
        } catch (err) {
          console.error("Failed to load heading: ", err);
        }
      },

      async loginToApp(value: LoginDto): Promise<string> {
        try{
          const login = await firstValueFrom(authRequest.login(value));
          patchState(state, {loggedIn: !!login});
          return login.token;
        } catch (err){
          console.log("Error occurred while logging into app: ", err);
          throw err;
        }
      },
    }
  })
)
