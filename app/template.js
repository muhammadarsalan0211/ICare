// Re-mounts on every navigation, replaying a short CSS entrance animation (no JS needed).
export default function Template({ children }) {
  return <div className="page-in">{children}</div>;
}
