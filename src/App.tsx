import { useStore } from './store/useStore';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import InterviewPage from './pages/InterviewPage';
import PracticePage from './pages/PracticePage';
import WritingPage from './pages/WritingPage';
import ChatbotPage from './pages/ChatbotPage';
import VoicePage from './pages/VoicePage';
import MockTestPage from './pages/MockTestPage';
import ScoresPage from './pages/ScoresPage';
import SettingsPage from './pages/SettingsPage';

function PageRouter() {
  const { currentPage } = useStore();

  switch (currentPage) {
    case 'home': return <HomePage />;
    case 'interview': return <InterviewPage />;
    case 'practice': return <PracticePage />;
    case 'writing': return <WritingPage />;
    case 'chatbot': return <ChatbotPage />;
    case 'voice': return <VoicePage />;
    case 'mocktest': return <MockTestPage />;
    case 'scores': return <ScoresPage />;
    case 'settings': return <SettingsPage />;
    default: return <HomePage />;
  }
}

export default function App() {
  return (
    <Layout>
      <PageRouter />
    </Layout>
  );
}
