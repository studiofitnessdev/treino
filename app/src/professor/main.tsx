import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import { render } from 'preact';
import './professor.css';
import './tela.css';
import { App } from './professor';

render(<App />, document.getElementById('app')!);
