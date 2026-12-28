import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import HaikuApp from './java/HaikuApp';
createRoot(document.getElementById('root')!).render(<StrictMode><HaikuApp/></StrictMode>);
