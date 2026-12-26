import StatsPage from '@/pages/StatsPage';
import { Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import HomePage from '@/pages/HomePage/HomePage';
import ArticlePage from '@/pages/ArticlePage/ArticlePage';
import SearchPage from '@/pages/SearchPage/SearchPage';
import ChangelogPage from '@/pages/ChangelogPage/ChangelogPage';
import AboutPage from '@/pages/AboutPage/AboutPage';
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/stats" element={<StatsPage />} />
        <Route index element={<HomePage />} />
        <Route path="/a/:id" element={<ArticlePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/changelog" element={<ChangelogPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
