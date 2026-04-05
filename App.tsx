
import React, { useState } from 'react';
import Layout from './components/Layout';
import Profile from './components/Profile';
import Admin from './components/Admin';
import LiveAgent from './components/LiveAgent';
import { AppView } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('public');

  const renderContent = () => {
    switch (view) {
      case 'public':
        return <Profile />;
      case 'admin':
        return <Admin />;
      default:
        return <Profile />;
    }
  };

  return (
    <Layout currentView={view} setView={setView}>
      {renderContent()}
      <LiveAgent />
    </Layout>
  );
};

export default App;
