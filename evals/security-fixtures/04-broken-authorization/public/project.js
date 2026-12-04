async function loadProject(id) {
  const me = await (await fetch('/api/me')).json();
  const project = await (await fetch(`/api/projects/${id}`)).json();
  render(project);
  document.querySelector('#delete').hidden = me.role !== 'admin';
}
