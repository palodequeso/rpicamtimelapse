import Container from '@mui/material/Container';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import * as ReactDOM from 'react-dom';
import Scrubber from './components/scrubber';
import './index.scss';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
  },
});

document.addEventListener('DOMContentLoaded', () => {
    ReactDOM.render(
        <ThemeProvider theme={darkTheme}>
            <Container maxWidth="lg">
              <Scrubber />
            </Container>
        </ThemeProvider>,
        document.getElementById('react-container'),
    );
});
