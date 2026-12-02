import { Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import HomePage from '@/pages/HomePage/HomePage';
import ArticlePage from '@/pages/ArticlePage/ArticlePage';
import SearchPage from '@/pages/SearchPage/SearchPage';
import ReaderPage from '@/pages/ReaderPage/ReaderPage';
import AboutPage from '@/pages/AboutPage/AboutPage';
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="/a/:id" element={<ArticlePage />} />
        <Route path="/read/:id" element={<ReaderPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
