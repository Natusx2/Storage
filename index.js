import '@expo/metro-runtime';
import { registerRootComponent } from 'expo';

import App from './App';
import EuroprotocolApp from './EuroprotocolApp';
import TodoApp from './TodoApp';

let Root = App;
if (process.env.EXPO_PUBLIC_APP === 'todo') Root = TodoApp;
if (process.env.EXPO_PUBLIC_APP === 'europrotocol') Root = EuroprotocolApp;

registerRootComponent(Root);
