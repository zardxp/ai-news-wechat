import ReactMarkdown from 'react-markdown';
import log from '../../../CHANGELOG.md?raw';

export default function ChangelogPage() {
  return (
    <main className="prose prose-stone mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <ReactMarkdown>{log}</ReactMarkdown>
    </main>
  );
}
