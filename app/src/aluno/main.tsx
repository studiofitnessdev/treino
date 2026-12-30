import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import { render } from 'preact';
import './aluno.css';
import '../comum/tela.css';
import { App } from './aluno';

render(<App />, document.getElementById('app')!);
if (import.meta.env.PROD) navigator.serviceWorker?.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}); // without it the app just needs signal to open
