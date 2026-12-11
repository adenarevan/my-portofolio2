// Only a completed read for this URL can establish that an article is missing.
// Loading, navigation, and failed reads must never withdraw a public URL from search.
export function articlePageState(state, postId) {
  const loading = state.postId !== postId || state.loading;
  const error = !loading && state.error;
  const post = !loading && !error && state.post?.id === postId ? state.post : null;
  return { post, loading, error, noIndex: !loading && !error && !post };
}
