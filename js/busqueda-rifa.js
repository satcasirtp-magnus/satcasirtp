(() => {
  const section = document.getElementById('numeros-rifa');
  const nameField = document.getElementById('raffle-name');
  const numberField = document.getElementById('raffle-numbers');
  const options = document.getElementById('raffle-name-options');
  const help = document.getElementById('raffle-help');
  const status = document.getElementById('raffle-status');
  if (!section || !nameField || !numberField || !options) return;

  let members = [];
  let loaded = false;
  let loading = false;

  const normalize = value => value.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');

  async function loadMembers() {
    if (loaded || loading) return;
    loading = true;
    try {
      const response = await fetch('assets/numeros-rifa.js', { cache: 'force-cache' });
      if (!response.ok) throw new Error('No se pudo cargar la lista.');
      members = await response.json();
      members.sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
      const fragment = document.createDocumentFragment();
      members.forEach(member => {
        const option = document.createElement('option');
        option.value = member.name;
        fragment.append(option);
      });
      options.replaceChildren(fragment);
      nameField.disabled = false;
      help.textContent = `${members.length} afiliados en la lista. Escribe tu nombre para encontrarlo.`;
      loaded = true;
    } catch (error) {
      help.textContent = 'No fue posible cargar la lista. Recarga la página para intentarlo de nuevo.';
    } finally {
      loading = false;
    }
  }

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        loadMembers();
        observer.disconnect();
      }
    }, { rootMargin: '180px' })
    : null;
  if (observer) observer.observe(section);
  else loadMembers();

  nameField.addEventListener('input', () => {
    const query = normalize(nameField.value);
    numberField.value = '';
    status.hidden = true;
    if (!query) return;
    const member = members.find(item => normalize(item.name) === query);
    if (member) {
      numberField.value = [...member.numbers].sort((a, b) => Number(a) - Number(b)).join(' · ');
      return;
    }
    const hasMatch = members.some(item => normalize(item.name).includes(query));
    if (!hasMatch && query.length >= 3) {
      status.textContent = 'No encontramos ese nombre. Revisa la escritura o selecciónalo de la lista.';
      status.hidden = false;
    }
  });
})();

