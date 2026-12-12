export default function DataNotice({ message }) {
  return (
    <p className="data-notice" role="status">
      {message}
    </p>
  );
}
