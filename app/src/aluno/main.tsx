import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import { render } from 'preact';
import './aluno.css';
import '../comum/tela.css';
import { App } from './aluno';

render(<App />, document.getElementById('app')!);
