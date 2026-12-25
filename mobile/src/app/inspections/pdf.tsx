import { useLocalSearchParams } from 'expo-router';

import { PdfViewer } from '../../components/pdf-viewer';

export default function CheckPdf() {
  const { url } = useLocalSearchParams<{ url: string }>();
  return <PdfViewer url={url} />;
}
