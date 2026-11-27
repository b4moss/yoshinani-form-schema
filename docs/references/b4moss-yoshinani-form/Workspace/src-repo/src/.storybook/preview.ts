import type { Preview } from '@storybook/web-components';
import '../index';
import '../styles/index.css';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    controls: { matchers: { color: /(background|color)$/i } },
  },
};

export default preview;
