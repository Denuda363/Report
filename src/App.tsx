/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider } from './store/AppContext';
import { Layout } from './components/Layout';
import { DevErrorBoundary } from './components/DevErrorBoundary';

export default function App() {
  return (
    <DevErrorBoundary boundaryName="AppRoot">
      <AppProvider>
        <Layout />
      </AppProvider>
    </DevErrorBoundary>
  );
}
