export function PdfViewer({ url }: { url: string }) {
  return <iframe src={url} title="PDF" style={{ flex: 1, border: 0 }} />;
}
