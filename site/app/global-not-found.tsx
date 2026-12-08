import { DocumentLayout } from '../components/document-layout.tsx';
import { NotFoundContent } from '../components/not-found-content.tsx';
import { missingMetadata } from '../config/page-metadata.ts';

export const metadata = missingMetadata();

export default function GlobalNotFound() {
  return (
    <DocumentLayout locale="en" languageHome>
      <NotFoundContent />
    </DocumentLayout>
  );
}
