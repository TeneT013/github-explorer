import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import { Application } from './application/Application';
import { AuthServiceFactory } from './infrastructure/SupabaseAuthService';
import { GitHubUserRepository } from './infrastructure/GitHubUserRepository';
import { AppRouter } from './ui/AppRouter';
import { ErrorBoundary } from './ui/ErrorBoundary';
import './styles.css';

const app = new Application(
  AuthServiceFactory.create({
    url: import.meta.env.VITE_SUPABASE_URL,
    key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  }),
  new GitHubUserRepository(),
);
app.start();

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <ConfigProvider
      locale={ruRU}
      theme={{
        token: {
          colorPrimary: '#356849',
          colorInfo: '#356849',
          colorText: '#1e3028',
          colorTextSecondary: '#718078',
          colorBorder: '#dce3db',
          borderRadius: 9,
          controlHeightLG: 48,
          fontFamily: '"Segoe UI", Arial, sans-serif',
        },
      }}
    >
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppRouter app={app} />
      </BrowserRouter>
    </ConfigProvider>
  </ErrorBoundary>,
);
